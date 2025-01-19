import type { ProgressInfo } from 'electron-updater';
import { useCallback, useEffect, useState } from 'react';
import { useIsElectron } from '@/hooks';
import { cn, formatBytes } from '@/utils';
import {
  Button,
  Code,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Progress,
  useDisclosure,
} from '@heroui/react';
import { Icon } from '@iconify/react/dist/iconify.js';

export const UpdateButton = () => {
  const { isOpen, onOpen, onClose, onOpenChange } = useDisclosure();
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [versionInfo, setVersionInfo] = useState<VersionInfo>();
  const [updateError, setUpdateError] = useState<ErrorType>();
  const [progressInfo, setProgressInfo] = useState<Partial<ProgressInfo>>();

  const isElectron = useIsElectron();

  const [modalBtn, setModalBtn] = useState<{
    cancelText?: string;
    okText?: string;
    onCancel?: () => void;
    onOk?: () => void;
  }>({
    onCancel: onClose,
    onOk: () => {
      setProgressInfo({
        percent: 0,
      });
      void window.ipcRenderer?.invoke('start-download');
    },
  });

  const checkUpdate = async () => {
    setChecking(true);
    /**
     * @type {import('electron-updater').UpdateCheckResult | null | { message: string, error: Error }}
     */
    const result = await window.ipcRenderer?.invoke('check-update');

    setChecking(false);
    onOpen();
    if (result?.error) {
      setUpdateAvailable(false);
      setUpdateError(result.error);
    }
  };

  const onUpdateCanAvailable = useCallback(
    (_event: Electron.IpcRendererEvent, arg1: VersionInfo) => {
      setVersionInfo(arg1);
      setUpdateError(undefined);
      // Can be update
      if (arg1.update) {
        setModalBtn((state) => ({
          ...state,
          cancelText: '取消',
          okText: '更新',
          onOk: () => void window.ipcRenderer?.invoke('start-download'),
        }));
        setUpdateAvailable(true);
      } else {
        setUpdateAvailable(false);
      }
    },
    [],
  );

  const onUpdateError = useCallback(
    (_event: Electron.IpcRendererEvent, arg1: ErrorType) => {
      setUpdateAvailable(false);
      setDownloading(false);
      setUpdateError(arg1);
    },
    [],
  );

  const onDownloadProgress = useCallback(
    (_event: Electron.IpcRendererEvent, arg1: ProgressInfo) => {
      setProgressInfo(arg1);
      setDownloading(true);
    },
    [],
  );

  const onUpdateDownloaded = useCallback(
    (_event: Electron.IpcRendererEvent) => {
      setProgressInfo({ percent: 100 });
      setDownloading(false);
      setModalBtn((state) => ({
        ...state,
        cancelText: '稍后更新',
        okText: '立即退出并更新',
        onOk: () => void window.ipcRenderer?.invoke('quit-and-install'),
      }));
    },
    [],
  );

  useEffect(() => {
    window.ipcRenderer?.on('update-can-available', onUpdateCanAvailable);
    window.ipcRenderer?.on('update-error', onUpdateError);
    window.ipcRenderer?.on('download-progress', onDownloadProgress);
    window.ipcRenderer?.on('update-downloaded', onUpdateDownloaded);

    return () => {
      window.ipcRenderer?.off('update-can-available', onUpdateCanAvailable);
      window.ipcRenderer?.off('update-error', onUpdateError);
      window.ipcRenderer?.off('download-progress', onDownloadProgress);
      window.ipcRenderer?.off('update-downloaded', onUpdateDownloaded);
    };
  }, [
    onUpdateCanAvailable,
    onUpdateError,
    onDownloadProgress,
    onUpdateDownloaded,
  ]);

  const renderBodyContext = () => {
    if (updateError) {
      return (
        <div>
          <p className="mb-2 flex items-center gap-2">
            <Icon
              icon="fluent-mdl2:status-error-full"
              width={16}
              className="text-danger-500"
            />
            下载最新版本失败:
          </p>
          <p className="text-small text-default-500">{updateError.message}</p>
        </div>
      );
    }

    if (updateAvailable) {
      return (
        <div>
          <div className="flex gap-4">
            <div className="flex items-center">
              <span className="text-small text-default-500">当前版本</span>
              <Code className="ml-2">v{versionInfo?.version}</Code>
            </div>
            <div className="flex items-center">
              <span className="text-small text-default-500">最新版本</span>
              <Code color="success" className="ml-2">
                v{versionInfo?.newVersion}
              </Code>
            </div>
          </div>

          {progressInfo && (
            <Progress
              className="mt-4"
              aria-label="Downloading..."
              label={
                <div className="gap-2">
                  <span>
                    {progressInfo.percent === 100 ? '下载完成' : '下载中'}
                  </span>
                  <span
                    className={cn({
                      hidden:
                        progressInfo.percent === 0 ||
                        progressInfo.percent === 100,
                    })}
                  >
                    <span className="ml-2 text-tiny">
                      ({formatBytes(progressInfo.transferred)}/
                      {formatBytes(progressInfo.total)})
                    </span>
                    <span className="ml-2 text-tiny text-default-500">
                      {formatBytes(progressInfo.bytesPerSecond)}/s
                    </span>
                  </span>
                </div>
              }
              showValueLabel
              value={progressInfo.percent ?? 0}
            />
          )}
        </div>
      );
    }

    if (versionInfo && versionInfo.newVersion === versionInfo.version) {
      return (
        <div>
          当前已是最新版本{' '}
          <Code color="success" className="ml-2">
            v{versionInfo.newVersion}
          </Code>
        </div>
      );
    }

    return <div>{JSON.stringify(versionInfo ?? {}, null, 2)}</div>;
  };

  if (!isElectron) {
    return (
      <Button
        className="h-10 w-[163px] border-1 border-default-100 px-[16px] py-[10px] text-small font-medium leading-5"
        radius="full"
        color="primary"
        variant="bordered"
      >
        当前版本 v{window.__APP_VERSION__}
      </Button>
    );
  }

  return (
    <>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          <ModalHeader>检查更新</ModalHeader>
          <ModalBody
            className={cn({
              'mb-6': !updateAvailable,
            })}
          >
            {renderBodyContext()}
          </ModalBody>
          <ModalFooter
            className={cn({
              hidden: !updateAvailable,
            })}
          >
            <Button
              color="danger"
              variant="light"
              isDisabled={downloading}
              children={modalBtn.cancelText ?? '取消'}
              onPress={modalBtn.onCancel}
            />
            <Button
              color="primary"
              isDisabled={downloading}
              children={modalBtn.okText ?? '下一步'}
              onPress={modalBtn.onOk}
            />
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Button
        isDisabled={checking}
        className="h-10 w-[163px] border-1 border-default-100 px-[16px] py-[10px] text-small font-medium leading-5"
        radius="full"
        color="primary"
        onPress={() => {
          void checkUpdate();
        }}
      >
        {checking ? '检查中...' : '检查更新'}
      </Button>
    </>
  );
};

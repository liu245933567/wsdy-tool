import { useMemo } from 'react';

export const EmptyText = () => {
  const text = useMemo(() => {
    const TEXT_LIST = [
      '诸法因缘生，诸法因缘灭。因缘生灭法，佛说皆是空',
      '以一灯传诸灯，终至万灯皆明',
    ];

    return TEXT_LIST[Math.floor(Math.random() * TEXT_LIST.length)];
  }, []);

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="text-2xl font-bold">{text}</div>
    </div>
  );
};

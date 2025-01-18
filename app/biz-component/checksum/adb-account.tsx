import { Button, Input } from '@nextui-org/react';
import crypto from 'crypto';
import React from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';

type FormValues = {
  account: string;
  password: string;
  goldCoin: number;
  giftGoldCoin: number;
  privilege: number;
  event: string;
};

export const AdbAccountVerify = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>();

  const [checksum, setChecksum] = React.useState<string>();

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    let jyb = Number(data.goldCoin);
    let zpjyb = Number(data.giftGoldCoin);

    if (jyb + zpjyb >= 1999999999) {
      jyb = 1999999999 - zpjyb;
    }

    if (jyb < 0) {
      if (zpjyb + jyb > 0) {
        zpjyb += jyb;
        jyb = 0;
      } else {
        zpjyb = 0;
        jyb = 0;
      }
    }

    const str = [
      data.account,
      data.password,
      data.privilege.toString(16).padStart(8, '0').toUpperCase(),
      '',
      jyb.toString(16).padStart(8, '0').toUpperCase(),
      zpjyb.toString(16).padStart(8, '0').toUpperCase(),
      '',
      '',
      '',
      '',
      data.event || '',
      'ABCDEF',
    ].join('');

    const checksum = crypto
      .createHash('md5')
      .update(str)
      .digest('hex')
      .toUpperCase();

    setChecksum(checksum);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Input
        label="account"
        isInvalid={!!errors.account}
        errorMessage={errors.account?.message}
        {...register('account', { required: '请输入 account' })}
      />
      <Input
        label="password"
        isInvalid={!!errors.password}
        errorMessage={errors.password?.message}
        {...register('password', { required: '请输入 password' })}
      />
      <Input
        label="goldCoin"
        type="number"
        isInvalid={!!errors.goldCoin}
        errorMessage={errors.goldCoin?.message}
        {...register('goldCoin', { required: '请输入 goldCoin' })}
      />
      <Input
        label="giftGoldCoin"
        type="number"
        isInvalid={!!errors.giftGoldCoin}
        errorMessage={errors.giftGoldCoin?.message}
        {...register('giftGoldCoin', { required: '请输入 giftGoldCoin' })}
      />
      <Input
        label="privilege"
        type="number"
        isInvalid={!!errors.privilege}
        errorMessage={errors.privilege?.message}
        {...register('privilege', { required: '请输入 privilege' })}
      />

      <Input
        label="event"
        isInvalid={!!errors.event}
        errorMessage={errors.event?.message}
        {...register('event', { required: '请输入 event' })}
      />

      <Input
        label="计算结果 checknum"
        isDisabled
        value={checksum?.toString()}
      />

      <Button type="submit" color="primary" className="block w-full">
        提交
      </Button>
    </form>
  );
};

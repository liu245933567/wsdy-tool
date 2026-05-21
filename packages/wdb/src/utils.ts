const cacheData = {
  ip: '',
};

/**
 * 获取公网 IP
 * @returns
 */
export const getPublicIp = async () => {
  if (cacheData.ip) {
    return cacheData.ip;
  }

  try {
    const res = await fetch('https://www.ip.cn/api/index?ip=127.0.0.1&type=0');
    const data = (await res.json()) as {
      rs: number;
      code: number;
      address: string;
      ip: string;
      isDomain: number;
    };
    cacheData.ip = data.ip;

    return data.ip;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    return '127.0.0.1';
  }
};

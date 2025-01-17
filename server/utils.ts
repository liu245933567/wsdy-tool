import jwt from "jsonwebtoken";

// eslint-disable-next-line turbo/no-undeclared-env-vars
const SECRET_KEY = process.env.SECRET_KEY ?? "7a9c4f6d2e8b1a3f5d9c7b4e2a8f1d3e";

export const isElectron = () => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  return process.versions.electron !== undefined;
};

export const genJwtToken = ({
  userId,
  email,
}: {
  userId: string;
  email: string;
}) => {
  return jwt.sign({ userId, email }, SECRET_KEY, { expiresIn: "7d" });
};

export const verifyJwtToken = (token: string) => {
  return jwt.verify(token, SECRET_KEY) as { userId: string; email: string };
};

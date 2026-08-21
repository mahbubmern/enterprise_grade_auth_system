import bcrypt from "bcrypt";

//password salting
const salt_round = 12;

//password hashing

export const hashPassword = async (password) => {
  return bcrypt.hash(password, salt_round);
};

// compare hash password

export const comparePassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

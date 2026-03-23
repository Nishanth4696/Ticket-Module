import { jest } from "@jest/globals";

jest.unstable_mockModule("ioredis", () => ({
  default: class RedisMock {
    get = async () => null;
    set = async () => null;
    del = async () => null;
    quit = async () => null;
  },
}));

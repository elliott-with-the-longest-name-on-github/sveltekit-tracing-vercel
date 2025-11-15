import { command, query } from "$app/server";

let count = 0;

export const getMessage = query(() => {
  return new Promise<number>((resolve) => {
    setTimeout(() => {
      resolve(count);
    }, 1000);
  });
});

let inflight = Promise.resolve();

export const increment = command(async () => {
  inflight = inflight.then(async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    count++;
    await getMessage().refresh();
  });
  return inflight;
});

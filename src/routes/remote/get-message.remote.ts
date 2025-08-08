import { command, query } from "$app/server";

let count = 0;

export const getMessage = query(() => {
  return new Promise<number>((resolve) => {
    setTimeout(() => {
      resolve(count);
    }, 1000);
  });
});


export const increment = command(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  count++;
  await getMessage().refresh();
});
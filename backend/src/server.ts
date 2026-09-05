import app from './app';
import { env } from './config/env';

app.listen(env.port, () => {
  console.log(`🚀 Drone License API در حال اجرا روی پورت ${env.port} (${env.nodeEnv})`);
});

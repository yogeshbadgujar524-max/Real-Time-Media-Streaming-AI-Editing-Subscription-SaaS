import cron from "node-cron";
import {
  expireExpiredSubscriptions,
} from "../services/subscription.service.js";

const startSubscriptionExpiryJob = () => {
  // Run every 15 minutes.
  cron.schedule("*/15 * * * *", async () => {
    try {
      const result = await expireExpiredSubscriptions();

      if (result.expiredCount > 0) {
        console.log(
          `[Subscription Job] Expired ${result.expiredCount} subscription(s).`
        );
      }
    } catch (error) {
      console.error(
        "[Subscription Job] Failed to expire subscriptions:",
        error
      );
    }
  });

  console.log("[Subscription Job] Scheduled successfully.");
};

export default startSubscriptionExpiryJob;
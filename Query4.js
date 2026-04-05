const { MongoClient } = require("mongodb");
const { createClient } = require("redis");

async function main() {
  const mongo = new MongoClient("mongodb://localhost:27017");
  const redis = createClient();

  await mongo.connect();
  await redis.connect();

  const db = mongo.db("ieeevisTweets");
  const tweets = db.collection("tweets");

  // Use a sorted set where score = number of tweets per user
  const cursor = tweets.find({});
  for await (const doc of cursor) {
    if (doc.user && doc.user.screen_name) {
      await redis.zIncrBy("leaderboard", 1, doc.user.screen_name);
    }
  }

  // Get the top 10 users with the most tweets (highest scores)
  const top10 = await redis.zRangeWithScores("leaderboard", 0, 9, { REV: true });

  console.log("Top 10 users with the most tweets:");
  top10.forEach((entry, i) => {
    console.log(`${i + 1}. ${entry.value}: ${entry.score} tweets`);
  });

  await mongo.close();
  await redis.quit();
}

main().catch(console.error);

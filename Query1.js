const { MongoClient } = require("mongodb");
const { createClient } = require("redis");

async function main() {
  const mongo = new MongoClient("mongodb://localhost:27017");
  const redis = createClient();

  await mongo.connect();
  await redis.connect();

  const db = mongo.db("ieeevisTweets");
  const tweets = db.collection("tweets");

  // Initialize tweetCount to 0
  await redis.set("tweetCount", 0);

  // Query all tweets from Mongo and increment tweetCount for each
  const cursor = tweets.find({});
  for await (const doc of cursor) {
    await redis.incr("tweetCount");
  }

  // Get the final count and print it
  const count = await redis.get("tweetCount");
  console.log(`There were ${count} tweets`);

  await mongo.close();
  await redis.quit();
}

main().catch(console.error);

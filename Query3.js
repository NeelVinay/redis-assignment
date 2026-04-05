const { MongoClient } = require("mongodb");
const { createClient } = require("redis");

async function main() {
  const mongo = new MongoClient("mongodb://localhost:27017");
  const redis = createClient();

  await mongo.connect();
  await redis.connect();

  const db = mongo.db("ieeevisTweets");
  const tweets = db.collection("tweets");

  // Use a Redis set to store distinct screen_names
  // Sets automatically handle uniqueness
  const cursor = tweets.find({});
  for await (const doc of cursor) {
    if (doc.user && doc.user.screen_name) {
      await redis.sAdd("screen_names", doc.user.screen_name);
    }
  }

  // Get the size of the set (number of distinct users)
  const count = await redis.sCard("screen_names");
  console.log(`There are ${count} distinct users`);

  await mongo.close();
  await redis.quit();
}

main().catch(console.error);

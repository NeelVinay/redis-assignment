const { MongoClient } = require("mongodb");
const { createClient } = require("redis");

async function main() {
  const mongo = new MongoClient("mongodb://localhost:27017");
  const redis = createClient();

  await mongo.connect();
  await redis.connect();

  const db = mongo.db("ieeevisTweets");
  const tweets = db.collection("tweets");

  // Initialize favoritesSum to 0
  await redis.set("favoritesSum", 0);

  // Query all tweets and increment by each tweet's favorite_count
  const cursor = tweets.find({});
  for await (const doc of cursor) {
    const favorites = doc.favorite_count || 0;
    if (favorites > 0) {
      await redis.incrBy("favoritesSum", favorites);
    }
  }

  // Get the final sum and print it
  const sum = await redis.get("favoritesSum");
  console.log(`The total number of favorites is ${sum}`);

  await mongo.close();
  await redis.quit();
}

main().catch(console.error);

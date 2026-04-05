const { MongoClient } = require("mongodb");
const { createClient } = require("redis");

async function main() {
  const mongo = new MongoClient("mongodb://localhost:27017");
  const redis = createClient();

  await mongo.connect();
  await redis.connect();

  const db = mongo.db("ieeevisTweets");
  const tweets = db.collection("tweets");

  const cursor = tweets.find({});
  for await (const doc of cursor) {
    if (!doc.user || !doc.user.screen_name || !doc.id_str) continue;

    const screenName = doc.user.screen_name;
    const tweetId = doc.id_str;

    // Create a list for each user: tweets:<screen_name> -> [tweetId1, tweetId2, ...]
    await redis.lPush(`tweets:${screenName}`, tweetId);

    // Create a hash for each tweet: tweet:<tweetId> -> { screen_name, text, created_at, ... }
    await redis.hSet(`tweet:${tweetId}`, {
      user_name: screenName,
      text: doc.text || "",
      created_at: doc.created_at || "",
      retweet_count: String(doc.retweet_count || 0),
      favorite_count: String(doc.favorite_count || 0),
    });
  }

  // Demo: show tweets for a sample user
  // Get a random screen_name from the set (if Query3 was run) or pick one
  const members = await redis.sMembers("screen_names");
  const sampleUser = members.length > 0 ? members[0] : null;

  if (sampleUser) {
    const tweetIds = await redis.lRange(`tweets:${sampleUser}`, 0, -1);
    console.log(`User @${sampleUser} has ${tweetIds.length} tweets:`);

    for (const id of tweetIds.slice(0, 3)) {
      const tweet = await redis.hGetAll(`tweet:${id}`);
      console.log(`  Tweet ${id}: "${tweet.text.substring(0, 80)}..."`);
    }

    if (tweetIds.length > 3) {
      console.log(`  ... and ${tweetIds.length - 3} more`);
    }
  }

  await mongo.close();
  await redis.quit();
}

main().catch(console.error);

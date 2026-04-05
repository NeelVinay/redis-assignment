# Assignment 6 - Redis Queries on IEEE VIS 2020 Tweet Data

## Overview

This project uses Node.js to interact with an in-memory Redis database, building on the MongoDB dataset from Assignment 5. The dataset contains 6,650 tweets collected during the 2020 IEEE VIS Conference. Each query reads tweet data from MongoDB and stores computed results in Redis using various data structures such as counters, sets, sorted sets, lists, and hashes.

## Prerequisites

- **Node.js** (v16 or higher)
- **MongoDB** running on `localhost:27017` with the `ieeevisTweets` database loaded
- **Redis** running on `localhost:6379`

### Loading the Data

If the MongoDB data is not already loaded, download and import the tweet dump:

1. Download the dataset: [ieeevis2020Tweets.dump.bz2](https://johnguerra.co/viz/influentials/ieeevis2020/ieeevis2020Tweets.dump.bz2)
2. Extract the `.bz2` file to get `ieeevis2020Tweets.dump`
3. Import into MongoDB:
   ```bash
   mongoimport -h localhost:27017 -d ieeevisTweets -c tweets --file ieeevis2020Tweets.dump
   ```

## Installation

```bash
npm install
```

## Running the Queries

Each query can be run individually:

```bash
node Query1.js
node Query2.js
node Query3.js
node Query4.js
node Query5.js
```

## Queries

### Query 1 - Total Tweet Count

Counts the total number of tweets in the dataset. Initializes a `tweetCount` key in Redis using `SET`, increments it with `INCR` for each tweet found in MongoDB, and retrieves the final value with `GET`.

**Redis data structure:** String (counter)

### Query 2 - Total Favorites

Computes the total number of favorites across all tweets. Uses `SET` to initialize a `favoritesSum` key, `INCRBY` to add each tweet's favorite count, and `GET` to retrieve the result.

**Redis data structure:** String (counter)

### Query 3 - Distinct Users

Determines how many unique users are in the dataset. Adds each tweet's `screen_name` to a Redis set called `screen_names` using `SADD`. Since sets enforce uniqueness, the final set size (retrieved with `SCARD`) gives the distinct user count.

**Redis data structure:** Set

### Query 4 - Leaderboard (Top 10 Users by Tweet Count)

Creates a leaderboard of the top 10 users who tweeted the most. Uses a Redis sorted set called `leaderboard`, incrementing each user's score with `ZINCRBY` for every tweet they authored. The top 10 are retrieved in descending order.

**Redis data structure:** Sorted Set

### Query 5 - Tweets by User (Lists and Hashes)

Builds a structure that allows retrieving all tweets for a specific user. For each user, a Redis list keyed as `tweets:<screen_name>` stores their tweet IDs. Each tweet's details are stored in a Redis hash keyed as `tweet:<tweet_id>`, containing fields like `user_name`, `text`, `created_at`, `retweet_count`, and `favorite_count`.

**Redis data structures:** List + Hash

## Technologies Used

- **Node.js** - Runtime environment
- **MongoDB** (`mongodb` npm package) - Source database for tweet data
- **Redis** (`redis` npm package) - In-memory data store for computed results

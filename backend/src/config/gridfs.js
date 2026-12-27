import mongoose from "mongoose";

let gridFSBucket = null;

export const initializeGridFS = () => {
  const db = mongoose.connection.db;

  if (!db) {
    throw new Error(
      "MongoDB is not connected. Cannot initialize GridFS."
    );
  }

  gridFSBucket = new mongoose.mongo.GridFSBucket(db, {
    bucketName: "media",
  });

  console.log("GridFS bucket is ready.");

  return gridFSBucket;
};

export const getGridFSBucket = () => {
  if (!gridFSBucket) {
    throw new Error("GridFS has not been initialized.");
  }

  return gridFSBucket;
};

export const isGridFSReady = () => {
  return gridFSBucket !== null;
};
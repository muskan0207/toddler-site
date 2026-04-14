import * as tf from "@tensorflow/tfjs";
import { loadQuickDrawData } from "./quickdraw_loader"; // Helper function to load dataset

const LABELS = ["tree", "car", "star", "sun", "apple"];
const IMAGE_SIZE = 28;
const NUM_CLASSES = LABELS.length;
const BATCH_SIZE = 64;
const EPOCHS = 20;

async function trainModel() {
  console.log("📥 Loading dataset...");
  const { trainImages, trainLabels } = await loadQuickDrawData(LABELS, IMAGE_SIZE);

  console.log("✅ Data loaded! Building model...");
  const model = tf.sequential();

  model.add(tf.layers.conv2d({
    inputShape: [IMAGE_SIZE, IMAGE_SIZE, 1],
    filters: 32,
    kernelSize: 3,
    activation: "relu"
  }));
  model.add(tf.layers.maxPooling2d({ poolSize: 2 }));

  model.add(tf.layers.conv2d({ filters: 64, kernelSize: 3, activation: "relu" }));
  model.add(tf.layers.maxPooling2d({ poolSize: 2 }));
  model.add(tf.layers.flatten());
  model.add(tf.layers.dense({ units: 128, activation: "relu" }));
  model.add(tf.layers.dense({ units: NUM_CLASSES, activation: "softmax" }));

  model.compile({
    optimizer: "adam",
    loss: "categoricalCrossentropy",
    metrics: ["accuracy"],
  });

  console.log("🚀 Training model...");
  await model.fit(trainImages, trainLabels, {
    batchSize: BATCH_SIZE,
    epochs: EPOCHS,
    callbacks: tf.callbacks.earlyStopping({ patience: 3 })
  });

  console.log("💾 Saving model...");
  await model.save("localstorage://sketch_model");
  console.log("✅ Model saved to local storage");
  
}

trainModel();

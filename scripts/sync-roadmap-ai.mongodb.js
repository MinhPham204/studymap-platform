// Run with mongosh connected to the MongoDB instance hosting both databases.
// Copies roadmap data only; does not delete target records or modify the source.
const source = db.getSiblingDB('roadmap_service');
const target = db.getSiblingDB('roadmap_ai');

for (const name of ['RoadMapCategory', 'RoadMap']) {
  const documents = source.getCollection(name).find({}).toArray();
  if (documents.length > 0) {
    const result = target.getCollection(name).bulkWrite(documents.map(document => ({
      replaceOne: {
        filter: { _id: document._id },
        replacement: document,
        upsert: true,
      },
    })), { ordered: true });
    printjson({ collection: name, sourceCount: documents.length,
      inserted: result.upsertedCount, modified: result.modifiedCount });
  }

  for (const document of documents) {
    const copied = target.getCollection(name).findOne({ _id: document._id });
    if (EJSON.stringify(copied) !== EJSON.stringify(document)) {
      throw new Error('Verification failed for ' + name + ': ' + document._id);
    }
  }
  print(name + ': verified ' + documents.length + ' documents');
}

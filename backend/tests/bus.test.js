const request = require("supertest");
const app = require("../server");
const mongoose = require("mongoose");
const Bus = require("../models/Bus");
const Route = require("../models/Route");

let route;
let bus;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST, {
    useNewUrlParser: true,
    useUnifiedTopology: true
  });
  await Bus.deleteMany({});
  await Route.deleteMany({});

  route = await Route.create({ name: "Route A" });
  bus = await Bus.create({ vehicleNo: "KA01AB1234", route: route._id });
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe("Bus API", () => {
  it("should get buses by route", async () => {
    const res = await request(app).get(`/api/bus/route/${route._id}`);
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("should return 404 if no location exists", async () => {
    const res = await request(app).get(`/api/bus/${bus._id}/location`);
    expect(res.statusCode).toBe(404);
  });
});

import request from "supertest"
import {app} from "../src/app.js"
import { jest, describe, expect, test } from "@jest/globals"


describe("GET /hello", () => {
    test("return greetings", async () => {
        const response = await request(app)
            .get("/health")
        expect(response.status).toBe(200)
        expect(response.body.message).toBe("Hello")
    })

})
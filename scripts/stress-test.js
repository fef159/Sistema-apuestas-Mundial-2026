import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 20 },
    { duration: "1m", target: 60 },
    { duration: "30s", target: 0 }
  ],
  thresholds: {
    http_req_duration: ["p(95)<800"],
    http_req_failed: ["rate<0.05"]
  }
};

export default function () {
  const baseUrl = __ENV.BASE_URL || "http://localhost";
  const response = http.get(`${baseUrl}/api/health`);
  check(response, {
    "health is ok": (res) => res.status === 200,
    "database connected": (res) => String(res.body).includes("connected")
  });
  sleep(1);
}

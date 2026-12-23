const DISHES = {
  "1": {
    dish: "סלט ירוק עם אגוזי מלך",
    nuts: true,
    answer: "כן, יש אגוזי מלך במנה."
  },
  "2": {
    dish: "שקשוקה ביתית",
    nuts: false,
    answer: "לא, אין אגוזים במנה."
  },
  "3": {
    dish: "בקלאווה פיסטוק ואגוזים",
    nuts: true,
    answer: "כן, יש פיסטוק ואגוזים במנה."
  }
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8"
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: CORS_HEADERS
  });
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "GET") {
      return jsonResponse(
        { error: "Method not allowed. Use GET." },
        405
      );
    }

    const url = new URL(request.url);
    if (url.pathname !== "/" && url.pathname !== "/check") {
      return jsonResponse(
        { error: "Not found. Use /?dish=1, /?dish=2, or /?dish=3." },
        404
      );
    }

    const dishParam = url.searchParams.get("dish");
    if (dishParam === null || dishParam.trim() === "") {
      return jsonResponse(
        {
          error: "Missing query parameter 'dish'. Use ?dish=1, ?dish=2, or ?dish=3.",
          available: ["1", "2", "3"]
        },
        400
      );
    }

    const key = dishParam.trim();
    if (!/^[1-9]\d*$/.test(key)) {
      return jsonResponse(
        {
          error: "Invalid 'dish' parameter. Expected a positive integer (1, 2, or 3)."
        },
        400
      );
    }

    const found = DISHES[key];
    if (!found) {
      return jsonResponse(
        {
          error: `Dish '${key}' not found. Available dishes: 1, 2, 3.`
        },
        404
      );
    }

    return jsonResponse(found, 200);
  }
};

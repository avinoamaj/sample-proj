<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$dataFile = __DIR__ . '/data.json';

// Default team data to initialize the system
$defaultData = [
    [
        "id" => "1",
        "name" => "רוני לוי",
        "role" => "מנכ\"לית ומייסדת שותפה",
        "bio" => "מובילה את החזון האסטרטגי והחדשנות ב-Sample-Proj. בעלת ניסיון של מעל עשור בהובלת סטארטאפים טכנולוגיים וניהול מוצר. חובבת קפה מושבעת ורכיבה על אופניים בסופי שבוע.",
        "email" => "roni@sample-proj.co.il",
        "phone" => "054-1234567",
        "color" => "yellow",
        "image" => "assets/roni.png"
    ],
    [
        "id" => "2",
        "name" => "דניאל כהן",
        "role" => "מפתח תוכנה ראשי",
        "bio" => "ארכיטקט מערכת ומפתח Full-Stack שמדבר קוד בשלוש שפות שונות (ולא רק תכנות). אחראי על בניית התשתיות העמידות והמהירות של המוצרים שלנו. מנגן בגיטרה בס בזמנו הפנוי.",
        "email" => "daniel@sample-proj.co.il",
        "phone" => "052-7654321",
        "color" => "cyan",
        "image" => "assets/daniel.png"
    ],
    [
        "id" => "3",
        "name" => "מיכל אברהם",
        "role" => "מעצבת מוצר ראשית",
        "bio" => "יוצרת חוויות משתמש מרהיבות ואינטואיטיביות. מתמחה בעיצוב ממשקים (UI/UX), בניית מיתוג ואינטגרציות של מערכות עיצוב מורכבות. מאמינה שאין דבר כזה \"יותר מדי צבע\".",
        "email" => "michal@sample-proj.co.il",
        "phone" => "050-9876543",
        "color" => "green",
        "image" => "assets/michal.png"
    ],
    [
        "id" => "4",
        "name" => "איתי מזרחי",
        "role" => "מנהל שיווק וקהילה",
        "bio" => "אחראי על הקשר החי של החברה עם הלקוחות ועל הפצת הבשורה. מומחה בקמפיינים יצירתיים ברשתות, כתיבת תוכן מרתק וניהול קהילות טכנולוגיות תוססות. תמיד מעודכן בטרנדים הכי חמים ברשת.",
        "email" => "itai@sample-proj.co.il",
        "phone" => "053-1112223",
        "color" => "pink",
        "image" => "assets/itai.png"
    ]
];

// Initialize file if not exists
if (!file_exists($dataFile)) {
    file_put_contents($dataFile, json_encode($defaultData, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (file_exists($dataFile)) {
        $content = file_get_contents($dataFile);
        echo $content;
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Failed to read data file"]);
    }
} elseif ($method === 'POST') {
    $input = file_get_contents('php://input');
    $decoded = json_decode($input, true);
    
    if (is_array($decoded)) {
        $result = file_put_contents($dataFile, json_encode($decoded, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
        if ($result !== false) {
            echo json_encode(["status" => "success", "message" => "Data saved successfully"]);
        } else {
            http_response_code(500);
            echo json_encode(["status" => "error", "message" => "Failed to write data file. Check file permissions."]);
        }
    } else {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Invalid JSON data received"]);
    }
} else {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
}
?>

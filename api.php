<?php
/**
 * Petal.pk Intelligence Cloud - Backend API
 * Handles data persistence via local JSON or MySQL.
 */

// Enable CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header('Content-Type: application/json');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

$storage_file = 'data.json';
$action = $_GET['action'] ?? '';

// --- DATABASE CONFIGURATION (Optional for MySQL) ---
$use_mysql = false; 
$db_host = 'localhost';
$db_name = 'your_db_name';
$db_user = 'your_db_user';
$db_pass = 'your_db_pass';

function get_storage_data($file) {
    if (!file_exists($file)) {
        return ['status' => 'empty'];
    }
    return json_decode(file_get_contents($file), true);
}

function save_storage_data($file, $data) {
    return file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT));
}

try {
    if ($action === 'load') {
        $data = get_storage_data($storage_file);
        echo json_encode($data);
    } 
    elseif ($action === 'sync') {
        $json = file_get_contents('php://input');
        $data = json_decode($json, true);
        
        if ($data) {
            save_storage_data($storage_file, $data);
            echo json_encode(['status' => 'success', 'timestamp' => time()]);
        } else {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Invalid JSON payload']);
        }
    } 
    else {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Action not found']);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
}
?>
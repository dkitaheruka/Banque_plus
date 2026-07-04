<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\LoanController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Middleware\JwtMiddleware;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login']);

Route::middleware(JwtMiddleware::class)->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::get('/dashboard', DashboardController::class);

    Route::apiResource('customers', CustomerController::class);
    Route::apiResource('accounts', AccountController::class);
    Route::get('/transactions', [TransactionController::class, 'index']);
    Route::post('/transactions/deposit', [TransactionController::class, 'deposit']);
    Route::post('/transactions/withdraw', [TransactionController::class, 'withdraw']);
    Route::post('/transactions/transfer', [TransactionController::class, 'transfer']);
    Route::apiResource('loans', LoanController::class)->except(['show', 'destroy']);

    Route::get('/reports/transactions.pdf', [ReportController::class, 'transactionsPdf']);
    Route::get('/reports/transactions.csv', [ReportController::class, 'transactionsExcel']);
    Route::get('/audit-logs', [ReportController::class, 'audit']);
});

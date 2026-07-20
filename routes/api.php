<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClientPortalController;
use App\Http\Controllers\Api\CustomerController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\LoanController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\TransactionController;
use App\Http\Controllers\Api\UserController;
use App\Http\Middleware\ClientJwtMiddleware;
use App\Http\Middleware\JwtMiddleware;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/client/login', [ClientPortalController::class, 'login']);
Route::middleware(ClientJwtMiddleware::class)->group(function () {
    Route::get('/client/me', [ClientPortalController::class, 'me']);
});

Route::middleware(JwtMiddleware::class)->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::get('/dashboard', DashboardController::class);

    Route::middleware(JwtMiddleware::class.':admin')->group(function () {
        Route::apiResource('users', UserController::class)->only(['index', 'store', 'update']);
    });

    Route::middleware(JwtMiddleware::class.':admin,manager,guichetier,agent')->group(function () {
        Route::apiResource('customers', CustomerController::class);
    });

    Route::middleware(JwtMiddleware::class.':admin,manager,guichetier,caissier,agent')->group(function () {
        Route::apiResource('accounts', AccountController::class);
    });

    Route::get('/transactions', [TransactionController::class, 'index']);

    Route::middleware(JwtMiddleware::class.':admin,manager,guichetier,caissier')->group(function () {
        Route::post('/transactions/deposit', [TransactionController::class, 'deposit']);
        Route::post('/transactions/withdraw', [TransactionController::class, 'withdraw']);
        Route::post('/transactions/transfer', [TransactionController::class, 'transfer']);
    });

    Route::middleware(JwtMiddleware::class.':admin,manager')->group(function () {
        Route::apiResource('loans', LoanController::class)->except(['show', 'destroy']);
    });

    Route::middleware(JwtMiddleware::class.':admin,manager,auditeur')->group(function () {
        Route::get('/reports/transactions.pdf', [ReportController::class, 'transactionsPdf']);
        Route::get('/reports/transactions.csv', [ReportController::class, 'transactionsExcel']);
        Route::get('/audit-logs', [ReportController::class, 'audit']);
    });
});

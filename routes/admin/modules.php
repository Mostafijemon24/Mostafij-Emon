<?php

use App\Http\Controllers\Admin\AiSearchController;
use App\Http\Controllers\Admin\AuditController;
use App\Http\Controllers\Admin\ContentController;
use App\Http\Controllers\Admin\InquiryController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\OverviewController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\SeoController;
use App\Http\Controllers\Admin\SiteSettingsController;
use App\Http\Controllers\Admin\TechnicalController;
use Illuminate\Support\Facades\Route;

Route::get('/', OverviewController::class)->name('dashboard');
Route::get('/edit', [OverviewController::class, 'edit']);

Route::get('/inquiries', [InquiryController::class, 'index'])->name('admin.inquiries');
Route::patch('/inquiries/{inquiry}', [InquiryController::class, 'update']);
Route::delete('/inquiries/{inquiry}', [InquiryController::class, 'destroy']);

Route::get('/pages', [PageController::class, 'index'])->name('admin.pages');
Route::post('/pages', [PageController::class, 'store']);
Route::put('/pages/{page}', [PageController::class, 'update']);
Route::post('/pages/{page}/revisions/{revision}/restore', [PageController::class, 'restore']);
Route::delete('/pages/{page}', [PageController::class, 'destroy']);

Route::get('/content/{type}', [ContentController::class, 'index'])->whereIn('type', ['articles', 'projects', 'products', 'services'])->name('admin.content');
Route::post('/content/{type}', [ContentController::class, 'store']);
Route::put('/content/{type}/{id}', [ContentController::class, 'update'])->whereNumber('id');
Route::delete('/content/{type}/{id}', [ContentController::class, 'destroy'])->whereNumber('id');

Route::get('/media', [MediaController::class, 'index'])->name('admin.media');
Route::post('/media', [MediaController::class, 'store']);
Route::put('/media/{media}', [MediaController::class, 'update']);
Route::delete('/media/{media}', [MediaController::class, 'destroy']);

Route::get('/seo', [SeoController::class, 'index'])->name('admin.seo');
Route::put('/seo/{page}', [SeoController::class, 'update']);
Route::get('/schema', [SeoController::class, 'schema'])->name('admin.schema');

Route::get('/ai-search', [AiSearchController::class, 'show'])->name('admin.ai');
Route::put('/ai-search', [AiSearchController::class, 'update']);

Route::get('/technical', [TechnicalController::class, 'show'])->name('admin.technical');
Route::put('/technical/robots', [TechnicalController::class, 'updateRobots']);
Route::post('/technical/redirects', [TechnicalController::class, 'storeRedirect']);
Route::put('/technical/redirects/{redirect}', [TechnicalController::class, 'updateRedirect']);
Route::delete('/technical/redirects/{redirect}', [TechnicalController::class, 'destroyRedirect']);

Route::get('/navigation', [SiteSettingsController::class, 'navigation'])->name('admin.navigation');
Route::put('/navigation', [SiteSettingsController::class, 'updateNavigation']);
Route::get('/settings', [SiteSettingsController::class, 'settings'])->name('admin.settings');
Route::put('/settings', [SiteSettingsController::class, 'updateSettings']);
Route::get('/integrations', [SiteSettingsController::class, 'integrations'])->name('admin.integrations');
Route::put('/integrations/{integration}', [SiteSettingsController::class, 'updateIntegration']);

Route::get('/audit', [AuditController::class, 'show'])->name('admin.audit');
Route::get('/audit/backup', [AuditController::class, 'backup']);
Route::post('/audit/users', [AuditController::class, 'storeUser']);
Route::put('/audit/users/{user}', [AuditController::class, 'updateUser']);
Route::delete('/audit/users/{user}', [AuditController::class, 'destroyUser']);

<?php

use App\Http\Controllers\ContactController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SeoFilesController;
use App\Http\Controllers\SiteController;
use Illuminate\Support\Facades\Route;

// Public website
Route::get('/', [SiteController::class, 'home'])->name('home');
Route::get('/about', [SiteController::class, 'about']);
Route::get('/services', [SiteController::class, 'services']);
Route::get('/services/{slug}', [SiteController::class, 'service']);
Route::get('/work', [SiteController::class, 'work']);
Route::get('/work/{slug}', [SiteController::class, 'project']);
Route::get('/case-studies', [SiteController::class, 'caseStudies']);
Route::get('/products', [SiteController::class, 'products']);
Route::get('/products/{slug}', [SiteController::class, 'product']);
Route::get('/engineering', [SiteController::class, 'engineering']);
Route::get('/insights', [SiteController::class, 'insights']);
Route::get('/insights/{slug}', [SiteController::class, 'article']);
Route::get('/lab', [SiteController::class, 'lab']);
Route::get('/privacy-policy', [SiteController::class, 'legal']);
Route::get('/terms', [SiteController::class, 'legal']);
Route::get('/search-index.json', [SiteController::class, 'searchIndex']);

Route::get('/contact', [ContactController::class, 'show'])->name('contact');
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:contact')->name('contact.store');

Route::get('/sitemap.xml', [SeoFilesController::class, 'sitemap']);
Route::get('/robots.txt', [SeoFilesController::class, 'robots']);
Route::get('/llms.txt', [SeoFilesController::class, 'llms']);

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
require __DIR__.'/admin.php';

// Pages created in the dashboard. Must stay last.
Route::fallback([SiteController::class, 'custom']);

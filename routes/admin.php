<?php

use Illuminate\Support\Facades\Route;

// Studio dashboard. Every route requires login and a dashboard role; viewers are read-only and
// every response is noindex (both enforced in EnsureRole). Each module group keeps its routes in
// its own file under routes/admin/.
Route::middleware(['auth', 'verified', 'role:owner,editor,viewer'])->prefix('admin')->group(function () {
    foreach (glob(__DIR__.'/admin/*.php') as $file) {
        require $file;
    }
});

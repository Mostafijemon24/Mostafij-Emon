<?php

return [
    // Where contact-form enquiries are emailed.
    'owner_email' => env('OWNER_EMAIL', 'hello@mostafijemon.com'),

    // Owner account created by the database seeder (registration is disabled).
    'admin_email' => env('ADMIN_EMAIL'),
    'admin_password' => env('ADMIN_PASSWORD'),
];

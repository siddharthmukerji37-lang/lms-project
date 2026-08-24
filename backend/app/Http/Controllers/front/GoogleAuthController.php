<?php

namespace App\Http\Controllers\front;

use App\Http\Controllers\Controller;
use App\Models\User;
use GuzzleHttp\Client;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    // Local PHP has no system CA bundle configured, so point Guzzle at one
    private function googleDriver()
    {
        return Socialite::driver('google')
            ->setHttpClient(new Client([
                'verify' => storage_path('certs/cacert.pem'),
            ]))
            ->stateless();
    }

    public function redirect()
    {
        return $this->googleDriver()->redirect();
    }

    public function callback()
    {
        try {
            $googleUser = $this->googleDriver()->user();
        } catch (\Throwable $e) {
            Log::error('Google OAuth failed: ' . $e->getMessage());
            return redirect(config('app.frontend_url') . '/account/login?google=error');
        }

        $frontend = config('app.frontend_url');

        $user = User::where('email', $googleUser->getEmail())->first();

        if ($user && $user->status == 0) {
            return redirect($frontend . '/account/login?google=suspended');
        }

        if (!$user) {
            $user = User::create([
                'name'      => $googleUser->getName() ?: $googleUser->getNickname() ?: 'Google User',
                'email'     => $googleUser->getEmail(),
                'password'  => Hash::make(Str::random(24)),
                'role'      => 'student',
                'status'    => 1,
                'avatar'    => $googleUser->getAvatar(),
                'google_id' => $googleUser->getId(),
            ]);
        } else {
            $user->google_id = $googleUser->getId();
            if (!$user->avatar && $googleUser->getAvatar()) {
                $user->avatar = $googleUser->getAvatar();
            }
            $user->save();
        }

        Auth::login($user);
        $token = $user->createToken('token')->plainTextToken;

        $params = http_build_query([
            'token' => $token,
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
            'role'  => $user->role,
        ]);

        return redirect($frontend . '/account/google/callback?' . $params);
    }
}

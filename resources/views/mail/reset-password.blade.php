<x-mail::message>
# Reset your password

Hi,

We received a request to reset the password for your {{ config('app.name') }} account.

<x-mail::button :url="$resetUrl">
Reset Password
</x-mail::button>

This link is valid for {{ $expiryHours }} hour and can only be used once. If you didn't request this, you can safely ignore this email — your password won't change.

Thanks,<br>
The {{ config('app.name') }} team
</x-mail::message>

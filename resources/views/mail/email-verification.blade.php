<x-mail::message>
# Verify your email address

Hi,

Thanks for signing up for a {{ config('app.name') }} account. Please confirm your email address to finish setting up your account.

<x-mail::button :url="$verifyUrl">
Verify Email
</x-mail::button>

This link is valid for {{ $expiryHours }} hour. If you didn't create this account, you can safely ignore this email.

Thanks,<br>
The {{ config('app.name') }} team
</x-mail::message>

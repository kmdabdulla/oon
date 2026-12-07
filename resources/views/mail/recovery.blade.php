<x-mail::message>
# Recover your journal

Someone requested access to your {{ config('app.name') }} journal. If this was you, use the button below.

<x-mail::button :url="$recoveryUrl">
Recover access
</x-mail::button>

This link expires in {{ $expiryMinutes }} minutes and can only be used once. If you didn't request this, you can safely ignore this email.

Thanks,<br>
The {{ config('app.name') }} team
</x-mail::message>

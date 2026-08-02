<x-mail::message>
# Welcome to {{ config('app.name') }}

Hi {{ $name }},

Thanks for signing up! Your account is ready — you can start building right away.

<x-mail::button :url="$dashboardUrl">
Go to dashboard
</x-mail::button>

Thanks,<br>
The {{ config('app.name') }} team
</x-mail::message>

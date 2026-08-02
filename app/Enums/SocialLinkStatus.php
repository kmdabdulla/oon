<?php

declare(strict_types=1);

namespace App\Enums;

enum SocialLinkStatus: string
{
    case Linked = 'linked';
    case EmailMismatch = 'email_mismatch';
    case LinkedElsewhere = 'linked_elsewhere';
}

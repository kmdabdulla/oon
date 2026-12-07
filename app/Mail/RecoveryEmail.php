<?php

declare(strict_types=1);

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RecoveryEmail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public readonly string $recoveryUrl) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Recover your journal',
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'mail.recovery',
            with: [
                'recoveryUrl' => $this->recoveryUrl,
                'expiryMinutes' => 30,
            ],
        );
    }
}

<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrganizationRegistrationPendingNotification extends Notification
{
    use Queueable;

    public function __construct(
        protected string $organizationName,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Tu solicitud en TIKETERA esta en revision')
            ->greeting('Hola '.$notifiable->name.',')
            ->line('Recibimos la solicitud para crear el espacio de operacion de '.$this->organizationName.'.')
            ->line('Nuestro equipo validara el alta y pronto habilitara tu acceso al dashboard.')
            ->line('Te avisaremos por este mismo correo cuando la cuenta quede activa.')
            ->salutation('Equipo TIKETERA');
    }
}

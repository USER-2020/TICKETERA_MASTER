<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrganizationAccessApprovedNotification extends Notification
{
    use Queueable;

    public function __construct(
        protected string $organizationName,
        protected string $loginUrl,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Tu acceso a TIKETERA ya fue activado')
            ->greeting('Hola '.$notifiable->name.',')
            ->line('Tu organizacion '.$this->organizationName.' ya fue aprobada y tu acceso al dashboard esta habilitado.')
            ->line('Datos de acceso:')
            ->line('Correo: '.$notifiable->email)
            ->action('Ingresar al dashboard', $this->loginUrl)
            ->line('Usa la contrasena que registraste al crear la solicitud. Si no la recuerdas, puedes restablecerla desde la pantalla de login.')
            ->salutation('Bienvenido a TIKETERA');
    }
}

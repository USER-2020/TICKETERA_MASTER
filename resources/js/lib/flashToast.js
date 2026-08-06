export function resolveFlashToast(status) {
    const messages = {
        'organization-user-created': { type: 'success', message: 'Usuario creado correctamente.' },
        'organization-user-updated': { type: 'success', message: 'Usuario actualizado correctamente.' },
        'organization-user-role-updated': { type: 'success', message: 'Rol del usuario actualizado.' },
        'organization-user-status-updated': { type: 'success', message: 'Estado del usuario actualizado.' },
        'organization-user-password-reset-sent': { type: 'success', message: 'Se envio el correo de reseteo.' },
        'organization-updated': { type: 'success', message: 'Organizacion actualizada correctamente.' },
        'payment-gateway-updated': { type: 'success', message: 'Pasarela actualizada correctamente.' },
        'payment-gateway-credentials-unlocked': { type: 'success', message: 'Credenciales desbloqueadas temporalmente para esta sesion.' },
        'profile-updated': { type: 'success', message: 'Perfil actualizado correctamente.' },
        'password-updated': { type: 'success', message: 'Contrasena actualizada correctamente.' },
        'event-created': { type: 'success', message: 'Evento creado correctamente.' },
        'event-updated': { type: 'success', message: 'Evento actualizado correctamente.' },
        'event-deleted': { type: 'success', message: 'Evento eliminado correctamente.' },
        'inventory-created': { type: 'success', message: 'Inventario creado para el evento.' },
        'inventory-item-created': { type: 'success', message: 'Producto creado correctamente.' },
        'inventory-item-updated': { type: 'success', message: 'Producto actualizado correctamente.' },
        'inventory-item-deleted': { type: 'success', message: 'Producto eliminado correctamente.' },
        'inventory-category-created': { type: 'success', message: 'Categoria creada correctamente.' },
        'inventory-category-updated': { type: 'success', message: 'Categoria actualizada correctamente.' },
        'inventory-category-deleted': { type: 'success', message: 'Categoria eliminada correctamente.' },
        'inventory-supplier-created': { type: 'success', message: 'Proveedor creado correctamente.' },
        'inventory-supplier-updated': { type: 'success', message: 'Proveedor actualizado correctamente.' },
        'inventory-supplier-deleted': { type: 'success', message: 'Proveedor eliminado correctamente.' },
        'inventory-movement-created': { type: 'success', message: 'Movimiento registrado correctamente.' },
        'inventory-reconciliation-created': { type: 'success', message: 'Cuadre generado correctamente.' },
        'inventory-reconciliation-approved': { type: 'success', message: 'Cuadre aprobado correctamente.' },
        'inventory-import-created': { type: 'success', message: 'Importacion registrada correctamente.' },
        'inventory-digital-menu-updated': { type: 'success', message: 'Menu digital actualizado correctamente.' },
        'inventory-settings-updated': { type: 'success', message: 'Configuracion actualizada correctamente.' },
        'superadmin-user-status-updated': { type: 'success', message: 'Estado del usuario actualizado.' },
        'superadmin-user-email-updated': { type: 'success', message: 'Correo del usuario actualizado.' },
        'superadmin-organization-modules-updated': { type: 'success', message: 'Modulos de la organizacion actualizados.' },
        'verification-link-sent': { type: 'success', message: 'Se envio el enlace de verificacion.' },
        'We have emailed your password reset link.': {
            type: 'success',
            message: 'Te enviamos por correo el enlace para restablecer tu contrasena.',
        },
        'Your password has been reset.': {
            type: 'success',
            message: 'Tu contrasena fue restablecida correctamente.',
        },
        'A new verification link has been sent to the email address you provided during registration.': {
            type: 'success',
            message: 'Se envio un nuevo enlace de verificacion al correo registrado.',
        },
        'Your profile has been updated.': {
            type: 'success',
            message: 'Tu perfil fue actualizado correctamente.',
        },
    };

    if (messages[status]) {
        return messages[status];
    }

    return {
        type: 'success',
        message: status,
    };
}

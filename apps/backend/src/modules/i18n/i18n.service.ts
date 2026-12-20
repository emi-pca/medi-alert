// Copyright (c) 2026, MediAlert

import { Injectable } from '@nestjs/common';
import { I18nService as i18n } from 'nestjs-i18n';

/**
 * Centralized internationalization (i18n) service.
 *
 * This service provides a structured and type-safe access layer
 * to localized messages used throughout the application.
 *
 * It acts as an abstraction over the underlying i18n library,
 * ensuring that:
 * - translation keys are centralized and discoverable,
 * - message usage is consistent across modules,
 * - refactors are safer and less error-prone,
 * - domain-specific messages are clearly grouped.
 *
 * This service is intended to be injected into application
 * services, exception mappers, and filters that require
 * localized, user-facing messages.
 */
@Injectable()
export class I18nService {
  // MARK: - Computed Properties

  /**
   * Authentication-related localized messages.
   *
   * These messages are used for authentication and
   * authorization flows such as sign-in, sign-up,
   * account verification, and access restrictions.
   */
  readonly authentication = {
    /**
     * Message displayed when a user attempts to authenticate
     * without having confirmed their account.
     */
    accountNotConfirmed: () => this.i18n.t('authentication.account_not_confirmed'),

    /**
     * Message displayed when a user needs to confirm their account
     * before completing the sign-up or authentication process.
     */
    confirmSignUpFailed: () => this.i18n.t('authentication.confirm_sign_up_failed'),

    /**
     * Message displayed when an inactive or disabled
     * user attempts to authenticate.
     */
    inactiveUser: () => this.i18n.t('authentication.inactive_user'),

    /**
     * Message displayed when authentication fails due
     * to invalid credentials.
     */
    invalidCredentials: () => this.i18n.t('authentication.invalid_credentials'),

    /**
     * Message displayed when a new password is required
     * to complete the authentication flow.
     */
    newPasswordRequired: () => this.i18n.t('authentication.new_password_required'),

    /**
     * Message displayed when a phone number is already
     * registered to another user account.
     */
    phoneNumberAlreadyRegistered: () => {
      return this.i18n.t('authentication.phone_number_already_registered');
    },

    /**
     * Message displayed when user registration fails due to
     * conflicting information (e.g., email or phone already registered).
     *
     * This is a generic message to prevent enumeration attacks
     * while guiding users to verify their information.
     */
    signupFailed: () => this.i18n.t('authentication.signup_failed'),

    /**
     * Message displayed when a user attempts to register
     * with an identifier that already exists.
     */
    userAlreadyExists: () => this.i18n.t('authentication.user_already_exists'),

    /**
     * Message displayed when a user cannot be found in the system
     * during authentication or account lookup.
     */
    userNotFound: () => this.i18n.t('authentication.user_not_found'),

    /**
     * Message prompting the user to verify their account
     * using a confirmation code or link.
     */
    verifyYourAccount: () => this.i18n.t('authentication.verify_your_account'),
  };

  /**
   * Common, cross-domain localized messages.
   *
   * These messages are generic and may be reused across
   * multiple modules and error scenarios.
   */
  readonly common = {
    /** Generic localized message for invalid request payloads. */
    validationError: () => this.i18n.t('common.validation_error'),

    /** Generic localized message for unauthenticated requests. */
    unauthenticated: () => this.i18n.t('common.unauthenticated'),

    /** Generic localized message for forbidden operations. */
    forbidden: () => this.i18n.t('common.forbidden'),

    /** Generic localized message for missing resources. */
    resourceNotFound: () => this.i18n.t('common.resource_not_found'),

    /** Generic localized message for resource conflicts. */
    conflict: () => this.i18n.t('common.conflict'),

    /** Generic localized message for semantically invalid requests. */
    unprocessableEntity: () => this.i18n.t('common.unprocessable_entity'),

    /** Generic localized message for rate-limited requests. */
    rateLimited: () => this.i18n.t('common.rate_limited'),

    /**
     * Message displayed when a request cannot be processed
     * due to invalid input or business rule violations.
     */
    requestCouldNotBeProcessed: () => this.i18n.t('common.request_could_not_be_processed'),

    /**
     * Message displayed when the service is temporarily
     * unavailable due to internal errors.
     */
    serviceUnavailable: () => this.i18n.t('common.service_unavailable'),
  };

  /**
   * User-related localized messages.
   *
   * These messages are used for user profile and account
   * lookup flows.
   */
  readonly user = {
    /**
     * Message displayed when a requested user
     * cannot be found.
     */
    userNotFound: () => this.i18n.t('user.user_not_found'),

    /**
     * Message displayed when attempting to update a user status
     * to the same value.
     */
    userStatusUnchanged: () => this.i18n.t('user.user_status_unchanged'),

    /**
     * Message displayed when a phone number is already registered.
     */
    phoneRegistered: () => this.i18n.t('user.phone_registered'),

    /**
     * Message displayed when a phone number is not registered.
     */
    phoneNotRegistered: () => this.i18n.t('user.phone_not_registered'),
  };

  /** Patient-related localized messages used at the HTTP boundary. */
  readonly patient = {
    userNotFound: () => this.i18n.t('patient.user_not_found'),
    roleMismatch: () => this.i18n.t('patient.role_mismatch'),
    statusInvalid: () => this.i18n.t('patient.status_invalid'),
    alreadyExists: () => this.i18n.t('patient.already_exists'),
    insuranceProviderNotFound: () => this.i18n.t('patient.insurance_provider_not_found'),
  };

  /**
   * Workspace-related localized messages.
   *
   * These messages are used for workspace creation, management,
   * and membership flows.
   */
  readonly workspaces = {
    /**
     * Message displayed when a requested workspace role
     * cannot be found.
     */
    roleNotFound: () => this.i18n.t('workspaces.role_not_found'),

    /**
     * Message that includes the workspace name (e.g. for confirmation
     * or display). Accepts a dynamic name via interpolation.
     *
     * @param name - The workspace name to interpolate into the message.
     * @returns The localized string with the name inserted.
     */
    workspaceName: (name: string) => this.i18n.t('workspaces.workspace_name', { args: { name } }),
  };

  // MARK: - Constructor

  /**
   * Creates a new {@link I18nService}.
   *
   * @param i18n - The underlying i18n provider used to
   * resolve translation keys into localized strings.
   */
  constructor(private readonly i18n: i18n) {}
}

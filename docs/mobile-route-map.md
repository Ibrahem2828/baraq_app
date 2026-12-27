# Mobile migration inventory

Design targets, not acceptance results. Settings uses Account plus the Appearance and Security stack routes. Checkout is nested in Subscription. Keep existing data entry and recovery paths. Unspecified product tools remain pending a retirement decision.

|Screen or route|Decision|Stitch target|
|---|---|---|
| AIJobProgress | Replace | ai_job_progress_recovery_mobile |
| AITaskForm | Keep because it is required by the new flow | 4._workspace_mobile |
| About | Needs clarification | No mobile frame |
| Appearance | Replace | settings_language_appearance_mobile |
| Security | Replace | settings_privacy_security_mobile |
| Account | Replace | 12._settings_mobile |
| BootstrapError | Keep because it is required by the new flow | 1._loading |
| ChangePassword | Keep because it is required by the new flow | settings_privacy_security_mobile |
| CollectionCreate | Keep because it is required by the new flow | library_sources_detail_mobile |
| CollectionDetails | Keep because it is required by the new flow | library_sources_detail_mobile |
| CollectionEdit | Keep because it is required by the new flow | library_sources_detail_mobile |
| CollectionUse | Keep because it is required by the new flow | library_sources_detail_mobile |
| EditProfile | Replace | 10._academic_profile_mobile, academic_profile_independent_study_mobile |
| Exams | Needs clarification | No mobile frame |
| Fahes | Replace | 4._workspace_mobile |
| FirstLecture | Needs clarification | No mobile frame |
| ForgotPassword | Replace | auth_password_recovery_mobile |
| Home | Replace | 2._home_mobile |
| JoinOrganization | Needs clarification | No mobile frame |
| Kholasa | Replace | 4._workspace_mobile |
| Khota | Replace | 4._workspace_mobile |
| Library | Replace | library_sources_detail_mobile |
| Login | Replace | 8._auth_mobile |
| MainTabs | Replace | 2._home_mobile |
| MistakeCreate | Needs clarification | No mobile frame |
| MistakesNotebook | Needs clarification | No mobile frame |
| NotificationPreferences | Replace | settings_notifications_mobile |
| Notifications | Replace | notifications_activity_mobile |
| Onboarding | Replace | onboarding_first_run_setup_mobile |
| OnboardingPreview | Replace | onboarding_first_run_setup_mobile |
| Plans | Replace | khota_study_plans_today_week_mobile |
| PrivacyPolicy | Keep because it is required by the new flow | settings_privacy_security_mobile |
| Profile | Replace | 10._academic_profile_mobile |
| ProfileSetup | Replace | 10._academic_profile_mobile, academic_profile_independent_study_mobile |
| ProjectCreate | Replace | 3._create_project_sheet |
| ProjectDetails | Replace | 4._workspace_mobile |
| ProjectEdit | Keep because it is required by the new flow | projects_all_projects_mobile |
| Projects | Replace | projects_all_projects_mobile |
| QuizCreate | Keep because it is required by the new flow | fahes_quizzes_list_detail_mobile |
| QuizDetails | Replace | fahes_quizzes_list_detail_mobile |
| QuizList | Replace | fahes_quizzes_list_detail_mobile |
| QuizResult | Replace | fahes_quiz_attempt_result_mobile |
| QuizSolve | Replace | fahes_quiz_attempt_result_mobile |
| Quizzes | Replace | fahes_quizzes_list_detail_mobile |
| Rasheed | Replace | 4._workspace_mobile |
| RecommendationDetails | Replace | rasheed_performance_recommendations_mobile |
| Recommendations | Replace | rasheed_performance_recommendations_mobile |
| Register | Replace | auth_create_account_mobile |
| ResetPassword | Keep because it is required by the new flow | auth_password_recovery_mobile |
| ReviewToday | Needs clarification | No mobile frame |
| Sada | Replace | 4._workspace_mobile |
| Settings | Replace | 12._settings_mobile, settings_language_appearance_mobile, settings_notifications_mobile, settings_privacy_security_mobile |
| SourceDetails | Replace | library_sources_detail_mobile |
| SourceUpload | Replace | library_sources_detail_mobile |
| SourceUse | Keep because it is required by the new flow | library_sources_detail_mobile |
| Sources | Replace | library_sources_detail_mobile |
| Splash | Replace | 1._loading |
| StudyPlanCreate | Keep because it is required by the new flow | khota_study_plans_today_week_mobile |
| StudyPlanDetails | Replace | khota_study_plans_today_week_mobile |
| StudyPlans | Replace | khota_study_plans_today_week_mobile |
| StudyReference | Needs clarification | No mobile frame |
| StudyTaskDetails | Keep because it is required by the new flow | khota_study_plans_today_week_mobile |
| SubjectsSelection | Replace | onboarding_first_run_setup_mobile |
| Subscription | Replace | 14._subscription_mobile, 16._checkout_sham_cash_mobile, sham_cash_approved, sham_cash_awaiting_review, sham_cash_rejected, sham_cash_upload_error, sham_cash_expired_or_cancelled |
| Summaries | Replace | kholasa_summaries_list_mobile |
| SummaryDetails | Replace | kholasa_summary_detail_mobile |
| SupportTicketCreate | Keep because it is required by the new flow | support_help_center_mobile |
| SupportTicketDetails | Keep because it is required by the new flow | support_help_center_mobile |
| SupportTickets | Replace | support_help_center_mobile |
| Terms | Keep because it is required by the new flow | settings_privacy_security_mobile |
| TodayTasks | Replace | khota_study_plans_today_week_mobile |
| TranscriptionDetails | Replace | sada_transcriptions_list_detail_mobile |
| Transcriptions | Replace | sada_transcriptions_list_detail_mobile |
| VerifyEmail | Replace | auth_verification_mobile |
| WeekPlan | Replace | khota_study_plans_today_week_mobile |
|Legacy home sections and visible bottom tab strip|Remove because it is obsolete and has no counterpart|2._home_mobile|

## Implementation review

See [mobile-integration.md](mobile-integration.md) for integration status, acceptance gaps and validation. The inventory includes container and tab names as well as stack screens. A mapped target describes the intended replacement. It does not imply visual acceptance or an enabled release gate.

- Onboarding and OnboardingPreview now share the setup overview. The retired slide component, data, image keys and four slide backgrounds or illustrations have no active destinations.
- ProfileSetup and EditProfile read and write independent_curriculum. Profile displays it without repurposing specialization.
- Account opens Appearance, NotificationPreferences and Security. Notifications remains the activity screen.
- ProjectDetails adds project-scoped transcript excerpts and page references for single-source results to the assistant used by SourceUse and CollectionUse. SourceDetails, CollectionDetails and AIJobProgress keep their own destinations.
- Subscription renders checkout and receipt history inline. Payment decisions are read from the wallet. Pre-transfer checkout expires when its quote is withdrawn or repriced and can be cancelled by its owner. Submitted receipts follow pending, rejected or atomically credited states. Approval without credit is excluded by the ledger invariant.
- The prototype flow diagram and desktop frames do not add mobile routes. Unmatched feature screens remain subject to their existing product and release rules.

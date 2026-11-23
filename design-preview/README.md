# SwappME redesign prototype

Open `index.html` in a browser, or serve this directory with a static server. This is a standalone, non-production design artifact: no React Native, backend, navigation, API contract, or existing app file has been changed.

## Product inventory from the current codebase

| Area | Current screens / components | Redesign treatment |
|---|---|---|
| Auth | Login, CreateUser, ForgotPassword, ResetPassword | One coherent auth shell; login shown in canvas, registration/recovery inherit it. |
| Marketplace | HomeScreen, DescriptionScreen, DescriptionQuestionScreen | Discover feed, full item detail and integrated question thread. |
| Publishing | GalleryScreen, ItemFormScreen | Three-step, draft-safe publication flow: photos → details/exchange intent → review/publish. |
| User inventory | MyPosts, SinglePost | Publication manager, active/paused/completed states, item management. |
| Offers | OfferForm, OfferingIn/Out views & items, RateItemModal, OfferComment | Product-to-product offer cards, incoming/outgoing segmentation, explicit status and contextual next actions. |
| Saved | FollowingView, FollowingItem | Saved listings view (named “Guardados” for clarity). |
| Seller Q&A | ReplyQuestionsScreen | Reply queue with context, response field and resolved state. |
| Profile | ProfileScreen, PersonalInfoScreen, ChangePasswordScreen | Profile hub, personal data, preference/location and security settings. |
| Navigation | Tabs, HomeStack, ItemStack, MyItemsStack, PortalStack, ProfileStack | Five tabs retained conceptually: Explore, My items, Create, Activity, Profile. |
| Notifications | Expo notification handlers + deep links; no dedicated screen | Proposed in-app Notification Center, preserving existing deep-link destinations. |

## UX audit

- **Current information architecture:** `Portal` combines received/offered/followed/questions in a crowded four-tab panel. The redesign turns it into Activity with short status segments and high-priority task ordering.
- **Detail fragmentation:** current `DescriptionScreen` is description-only while `DescriptionQuestionScreen` repeats item context. The redesign makes one decision-ready item page with photos, exchange intent, seller trust and questions.
- **Publication friction:** the current long `ItemFormScreen` follows the image gallery. The proposed progressive 3-step flow reduces cognitive load and preserves a draft.
- **Weak state hierarchy:** item/offer types and pending/rejected/completed states rely on disparate treatment. The system standardizes text + icon + color badges.
- **Navigation labels:** “Search” currently opens creation and “Portal” does not communicate its value. The visual prototype uses Create and Activity; the implementation can rename tab labels without changing routes.
- **Feedback gaps:** supply consistent skeleton, error/retry, empty, confirmation and success sheet patterns; do not rely on silent mutation completion.

## Design system

### Color

| Token | Value | Use |
|---|---:|---|
| Ink | `#112A2A` | Primary text / navigation |
| Mint | `#C9F3DF` | Brand surface / success-adjacent highlights |
| Coral | `#FF705E` | Primary action / attention |
| Mist | `#F7F7F3` | App background |
| Paper | `#FFFEFA` | Cards / elevated surfaces |
| Line | `#DCE5DF` | Borders |
| Success | `#287D5E` | Confirmed exchange |
| Warning | `#A56D00` | Needs response |
| Error | `#B84235` | Destructive/error state |

### Type & space

- Display: Fraunces 600/700 (32–40 mobile); UI/body: DM Sans (16/24 body, 14/20 supporting, 12/16 metadata).
- Spacing: 4, 8, 12, 16, 24, 32, 40, 48. Cards use 16–20 radius, buttons 12–14 radius, and 44px minimum tap targets.

### Reusable RN component specification

- `AppButton` (primary, secondary, ghost, destructive, loading)
- `ProductCard` (grid / featured / compact) and `ProductGallery`
- `ExchangeIntent`, `ExchangeOfferCard`, `OfferStatusBadge`
- `CategoryChip`, `SearchField`, `FilterSheet`, `LocationLabel`
- `UserRow`, `Avatar`, `Rating`, `QuestionCard`, `NotificationRow`
- `FormField`, `ImagePickerGrid`, `StepProgress`, `EmptyState`, `ErrorState`, `Skeleton`
- `ConfirmSheet` / `ActionSheet` for accept, reject, cancel, archive and complete actions

## Proposed RN implementation plan (after approval)

1. Add design tokens, typography, navigation theme and primitives without altering contracts.
2. Rebuild the shared card, offer, form and state components; create loading/error/empty variants.
3. Update tab chrome and Marketplace → detail → offer journey.
4. Implement publication wizard atop the existing `GalleryScreen` and `ItemFormScreen` payload / upload flow.
5. Rework My Items, Portal subsections, following, Q&A and profile against the reusable components.
6. Add an optional local notification-center screen and wire existing deep-link destinations to it.
7. Test iOS/Android responsiveness, keyboard behavior, screen readers, dynamic type, network states and current backend flows.

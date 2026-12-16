import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ElementType,
  type ReactElement,
} from "react";
import { useMutation, useQuery, type UseMutationResult } from "@tanstack/react-query";
import {
  type CmsForm,
  type CmsFormField,
  type CmsFormFieldConfig,
  type CmsFormFieldOption,
  type CmsFormFieldType,
  type CmsFormKind,
  type CmsFormListColumn,
  type CmsFormSubmission,
  cmsFormFieldConfigSchema,
} from "@shared/schema";
import { ProtectedRoute } from "@/components/shared/protected-route";
import { EditorLockNotice } from "@/components/shared/editor-lock-banner";
import { EditorSaveIndicator } from "@/components/shared/editor-save-indicator";
import { AdminSidebar } from "./admin-sidebar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CmsImageUpload } from "./cms/components/cms-image-upload";
import {
  Plus,
  GripVertical,
  Trash2,
  Mail,
  Save,
  Copy,
  PanelTopOpen,
  Type,
  Pilcrow,
  Hash,
  CheckSquare,
  CircleDot,
  EyeOff,
  Code2,
  SeparatorHorizontal,
  FileStack,
  Image,
  UserRound,
  CalendarDays,
  Clock3,
  Phone,
  MapPin,
  Link2,
  ListChecks,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  LayoutTemplate,
  ArrowLeft,
  Download,
  Inbox,
  Blocks,
  Search,
  ArrowUpRight,
  FileText,
} from "lucide-react";
import { useLockedResourceEditor } from "@/hooks/use-locked-resource-editor";
import type { useEditorLock } from "@/hooks/use-editor-lock";
import { useEditorSaveState } from "@/hooks/use-editor-save-state";
import { useUnsavedChangesGuard } from "@/hooks/use-unsaved-changes-guard";
import { onActivateKey } from "@/lib/a11y";
import { pairWithKeys, useRowKeys } from "@/hooks/use-row-keys";

const EMPTY_OPTIONS: CmsFormFieldOption[] = [];

type EditableForm = Omit<CmsForm, "createdAt" | "updatedAt">;

type FieldLibraryItem = {
  type: CmsFormFieldType;
  label: string;
  description: string;
  icon: ElementType;
  group: "standard" | "advanced";
};

const FIELD_LIBRARY: FieldLibraryItem[] = [
  {
    type: "text",
    label: "Single Line Text",
    description: "Names, titles, and short answers.",
    icon: Type,
    group: "standard",
  },
  {
    type: "textarea",
    label: "Paragraph Text",
    description: "Longer written responses.",
    icon: Pilcrow,
    group: "standard",
  },
  {
    type: "select",
    label: "Drop Down",
    description: "One choice from a menu.",
    icon: ChevronDown,
    group: "standard",
  },
  {
    type: "number",
    label: "Number",
    description: "Numeric values and counts.",
    icon: Hash,
    group: "standard",
  },
  {
    type: "checkbox",
    label: "Checkboxes",
    description: "Multiple selectable choices.",
    icon: CheckSquare,
    group: "standard",
  },
  {
    type: "radio",
    label: "Radio Buttons",
    description: "Choose one option from a list.",
    icon: CircleDot,
    group: "standard",
  },
  {
    type: "hidden",
    label: "Hidden",
    description: "Pass along hidden values in the submission.",
    icon: EyeOff,
    group: "standard",
  },
  {
    type: "html",
    label: "HTML / Embed",
    description: "Raw HTML, widget embeds, or iframe code.",
    icon: Code2,
    group: "standard",
  },
  {
    type: "section",
    label: "Section",
    description: "Break the form into titled sections with dividers.",
    icon: SeparatorHorizontal,
    group: "standard",
  },
  {
    type: "page",
    label: "Page",
    description: "Create multi-step forms with progress.",
    icon: FileStack,
    group: "standard",
  },
  {
    type: "image-choice",
    label: "Image Choice",
    description: "Visual choices with images.",
    icon: Image,
    group: "standard",
  },
  {
    type: "name",
    label: "Name",
    description: "Full name or split first and last name.",
    icon: UserRound,
    group: "advanced",
  },
  {
    type: "date",
    label: "Date",
    description: "Date picker style field.",
    icon: CalendarDays,
    group: "advanced",
  },
  {
    type: "time",
    label: "Time",
    description: "Time-specific input.",
    icon: Clock3,
    group: "advanced",
  },
  {
    type: "tel",
    label: "Phone",
    description: "Phone or WhatsApp number.",
    icon: Phone,
    group: "advanced",
  },
  {
    type: "address",
    label: "Address",
    description: "Street, city, state, postal code, and country.",
    icon: MapPin,
    group: "advanced",
  },
  {
    type: "website",
    label: "Website",
    description: "URL field for websites or social links.",
    icon: Link2,
    group: "advanced",
  },
  {
    type: "email",
    label: "Email",
    description: "Validated email address.",
    icon: Mail,
    group: "advanced",
  },
  {
    type: "multiselect",
    label: "Multi Select",
    description: "Select multiple options from one field.",
    icon: ListChecks,
    group: "advanced",
  },
  {
    type: "consent",
    label: "Consent",
    description: "Agreement checkbox with supporting copy.",
    icon: ShieldCheck,
    group: "advanced",
  },
  {
    type: "list",
    label: "List",
    description: "Repeatable rows with one or more columns.",
    icon: LayoutTemplate,
    group: "advanced",
  },
];

const FIELD_LIBRARY_GROUPS: Array<{ key: "standard" | "advanced"; label: string }> = [
  { key: "standard", label: "Standard Fields" },
  { key: "advanced", label: "Advanced Fields" },
];

const KIND_OPTIONS: Array<{ value: CmsFormKind; label: string }> = [
  { value: "contact", label: "Contact" },
  { value: "custom", label: "Custom" },
];

const FIELD_TYPE_OPTIONS = FIELD_LIBRARY.map((item) => ({ value: item.type, label: item.label }));
const CHOICE_LAYOUT_OPTIONS = [
  { value: "stacked", label: "Stacked" },
  { value: "inline", label: "Inline" },
  { value: "grid", label: "Grid" },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

function getFieldLibraryItem(type: CmsFormFieldType) {
  return FIELD_LIBRARY.find((item) => item.type === type);
}

function supportsChoices(type: CmsFormFieldType) {
  return ["select", "multiselect", "checkbox", "radio", "image-choice"].includes(type);
}

function isStructuralField(type: CmsFormFieldType) {
  return ["html", "section", "page"].includes(type);
}

function isFullWidthField(type: CmsFormFieldType) {
  return [
    "textarea",
    "html",
    "section",
    "page",
    "address",
    "consent",
    "list",
    "image-choice",
  ].includes(type);
}

function createDefaultOptions(type: CmsFormFieldType): CmsFormFieldOption[] {
  if (!supportsChoices(type)) return [];
  return [
    { label: "Option One", value: "option-one", imageUrl: "" },
    { label: "Option Two", value: "option-two", imageUrl: "" },
  ];
}

function createDefaultListColumns(): CmsFormListColumn[] {
  return [{ id: generateId(), label: "Item", placeholder: "" }];
}

function createDefaultConfig(type: CmsFormFieldType): Partial<CmsFormFieldConfig> {
  switch (type) {
    case "name":
      return { nameFormat: "full" };
    case "section":
      return {
        sectionTitle: "Section Title",
        sectionSubtitle: "Optional supporting description",
        showDivider: true,
        dividerColor: "#e2e8f0",
      };
    case "html":
      return {
        htmlContent: "<p>Add custom instructions, embed code, or HTML here.</p>",
      };
    case "page":
      return {
        pageTitle: "Step Title",
        pageDescription: "Optional progress guidance or step introduction.",
        nextButtonText: "Next",
        previousButtonText: "Previous",
      };
    case "image-choice":
      return {
        selectionMode: "single",
        choiceLayout: "grid",
      };
    case "checkbox":
    case "radio":
    case "select":
    case "multiselect":
      return {
        choiceLayout: type === "select" || type === "multiselect" ? "stacked" : "inline",
      };
    case "consent":
      return {
        consentCheckboxLabel: "I agree to the terms above.",
        consentDescription: "Explain what the person is agreeing to before they submit.",
      };
    case "address":
      return {
        showStreet2: false,
        showCountry: true,
        addressLayout: "stacked",
      };
    case "list":
      return {
        listColumns: createDefaultListColumns(),
        maxRows: 10,
      };
    case "hidden":
      return {
        defaultValue: "",
      };
    case "time":
      return {
        timeFormat: "12",
      };
    default:
      return {};
  }
}

function normalizeField(field: CmsFormField): CmsFormField {
  return {
    ...field,
    placeholder: field.placeholder ?? "",
    helpText: field.helpText ?? "",
    required: Boolean(field.required),
    width: field.width ?? (isFullWidthField(field.type) ? "full" : "half"),
    options: Array.isArray(field.options)
      ? field.options.map((option) => ({
          label: option.label,
          value: option.value,
          imageUrl: option.imageUrl ?? "",
        }))
      : createDefaultOptions(field.type),
    config: cmsFormFieldConfigSchema.parse({
      ...createDefaultConfig(field.type),
      ...(typeof field.config === "object" && field.config ? field.config : {}),
    }),
  };
}

function createField(type: CmsFormFieldType): CmsFormField {
  const id = generateId();
  const libraryItem = getFieldLibraryItem(type);
  const label = libraryItem?.label ?? "Field";
  const baseKey = slugify(label) || "field";

  return normalizeField({
    id,
    key: `${baseKey}-${id.slice(0, 4)}`,
    label,
    type,
    placeholder: "",
    helpText: "",
    required: !isStructuralField(type) && type !== "hidden",
    width: isFullWidthField(type) ? "full" : "half",
    options: createDefaultOptions(type),
    config: cmsFormFieldConfigSchema.parse(createDefaultConfig(type)),
  });
}

function createBlankForm(): EditableForm {
  return {
    id: `draft-${generateId()}`,
    name: "Untitled Form",
    slug: `form-${generateId().slice(0, 6)}`,
    description: "",
    kind: "custom",
    isSystem: false,
    isActive: true,
    fields: [],
    settings: {
      schemaVersion: 0,
      submitButtonText: "Submit",
      successMessage: "Thanks! Your submission has been received.",
      mailchimpEnabled: false,
      mailchimpTag: "",
      notifyAdmins: false,
      storeAsContactMessage: false,
    },
  };
}

function normalizeEditableForm(form: CmsForm): EditableForm {
  return {
    id: form.id,
    name: form.name,
    slug: form.slug,
    description: form.description ?? "",
    kind: form.kind,
    isSystem: Boolean(form.isSystem),
    isActive: Boolean(form.isActive),
    fields: Array.isArray(form.fields) ? form.fields.map(normalizeField) : [],
    settings: {
      schemaVersion:
        typeof form.settings?.schemaVersion === "number" ? form.settings.schemaVersion : 0,
      submitButtonText:
        typeof form.settings?.submitButtonText === "string"
          ? form.settings.submitButtonText
          : "Submit",
      successMessage:
        typeof form.settings?.successMessage === "string"
          ? form.settings.successMessage
          : "Thanks! Your submission has been received.",
      mailchimpEnabled: Boolean(form.settings?.mailchimpEnabled),
      mailchimpTag:
        typeof form.settings?.mailchimpTag === "string" ? form.settings.mailchimpTag : "",
      notifyAdmins: Boolean(form.settings?.notifyAdmins),
      storeAsContactMessage: Boolean(form.settings?.storeAsContactMessage),
    },
  };
}

function serializeEditableForm(form: EditableForm | null) {
  return form ? JSON.stringify(form) : "";
}

function moveItem<T>(items: T[], fromIndex: number, toIndex: number) {
  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  const adjustedIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
  next.splice(Math.max(0, adjustedIndex), 0, item);
  return next;
}

function choiceSummary(field: CmsFormField) {
  const count = field.options?.length ?? 0;
  return count > 0 ? `${count} choice${count === 1 ? "" : "s"}` : "No choices yet";
}

function fieldSubtitle(field: CmsFormField) {
  if (field.type === "section") return "Section break";
  if (field.type === "page") return "Page break / step";
  if (field.type === "html") return "HTML / embed block";
  if (supportsChoices(field.type)) return choiceSummary(field);
  if (field.type === "name" && field.config?.nameFormat === "split") return "First and last name";
  if (field.type === "list") return `${field.config?.listColumns?.length ?? 0} column list`;
  return field.required ? "Required field" : "Optional field";
}

function stringifySubmissionValue(value: unknown): string {
  if (value == null) return "";
  if (Array.isArray(value)) {
    return value
      .map((entry) => stringifySubmissionValue(entry))
      .filter(Boolean)
      .join(", ");
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const firstName = typeof record.firstName === "string" ? record.firstName.trim() : "";
    const lastName = typeof record.lastName === "string" ? record.lastName.trim() : "";
    const fullName = typeof record.fullName === "string" ? record.fullName.trim() : "";

    if (fullName) {
      return fullName;
    }

    if (firstName || lastName) {
      return [firstName, lastName].filter(Boolean).join(" ");
    }

    return Object.entries(record)
      .map(([key, entry]) => `${key}: ${stringifySubmissionValue(entry)}`)
      .filter((entry) => !entry.endsWith(": "))
      .join(" | ");
  }
  return String(value);
}

const submissionDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function formatSubmissionDate(value: string | Date | null | undefined) {
  if (!value) return "Unknown";
  return submissionDateFormatter.format(new Date(value));
}

function buildSubmissionCsv(submissions: CmsFormSubmission[]) {
  const fieldKeys = Array.from(
    new Set(
      submissions.flatMap((submission) =>
        Object.keys((submission.data ?? {}) as Record<string, unknown>),
      ),
    ),
  );
  const headers = ["Submission ID", "Submitted At", "Source", ...fieldKeys];
  const escapeCsv = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = submissions.map((submission) => {
    const values = [
      submission.id,
      submission.createdAt ? new Date(submission.createdAt).toISOString() : "",
      submission.source ?? "",
      ...fieldKeys.map((key) => stringifySubmissionValue((submission.data ?? {})[key])),
    ];
    return values.map((value) => escapeCsv(String(value))).join(",");
  });
  return [headers.map(escapeCsv).join(","), ...rows].join("\n");
}

function findSubmissionValue(
  data: Record<string, unknown>,
  preferredKeys: string[],
  matcher?: (key: string, value: unknown) => boolean,
) {
  for (const key of preferredKeys) {
    const value = data[key];
    const stringValue = stringifySubmissionValue(value).trim();
    if (stringValue) return stringValue;
  }

  if (matcher) {
    for (const [key, value] of Object.entries(data)) {
      if (matcher(key, value)) {
        const stringValue = stringifySubmissionValue(value).trim();
        if (stringValue) return stringValue;
      }
    }
  }

  return "";
}

function getSubmissionDisplayName(submission: CmsFormSubmission) {
  const data = (submission.data ?? {}) as Record<string, unknown>;
  const explicitFirstName = stringifySubmissionValue(data.firstName).trim();
  const explicitLastName = stringifySubmissionValue(data.lastName).trim();

  if (explicitFirstName || explicitLastName) {
    return [explicitFirstName, explicitLastName].filter(Boolean).join(" ");
  }

  return (
    findSubmissionValue(
      data,
      ["name", "fullName", "senderName", "first_name"],
      (key, value) =>
        /name/i.test(key) ||
        (typeof value === "object" &&
          value !== null &&
          ("full" in (value as Record<string, unknown>) ||
            "first" in (value as Record<string, unknown>) ||
            "last" in (value as Record<string, unknown>))),
    ) || "Unknown submitter"
  );
}

function getSubmissionEmail(submission: CmsFormSubmission) {
  const data = (submission.data ?? {}) as Record<string, unknown>;
  return (
    findSubmissionValue(
      data,
      ["email", "senderEmail", "emailAddress"],
      (key, value) => /email/i.test(key) || (typeof value === "string" && value.includes("@")),
    ) || "No email provided"
  );
}

function getSubmissionMessageExcerpt(submission: CmsFormSubmission) {
  const data = (submission.data ?? {}) as Record<string, unknown>;
  const raw =
    findSubmissionValue(
      data,
      ["message", "messageBody", "body", "comments", "comment", "details", "notes", "subject"],
      (key) => /message|comment|detail|note|subject/i.test(key),
    ) || "No message preview available";

  return raw.length > 140 ? `${raw.slice(0, 137).trimEnd()}...` : raw;
}

function FieldLibraryCard({
  item,
  onAdd,
  onDragStart,
  onDragEnd,
}: {
  item: FieldLibraryItem;
  onAdd: (type: CmsFormFieldType) => void;
  onDragStart: (type: CmsFormFieldType) => void;
  onDragEnd: () => void;
}) {
  const Icon = item.icon;

  return (
    <button
      type="button"
      draggable
      onClick={() => onAdd(item.type)}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "copyMove";
        event.dataTransfer.setData("text/plain", item.type);
        onDragStart(item.type);
      }}
      onDragEnd={onDragEnd}
      className="flex w-full items-start gap-3 rounded-xl border bg-background px-3 py-3 text-left transition-colors hover:border-primary hover:bg-primary/5"
    >
      <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-tight">{item.label}</p>
        <p className="mt-1 text-xs leading-snug text-muted-foreground">{item.description}</p>
      </div>
    </button>
  );
}

function ToggleCardGroup({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between text-left"
      >
        <h3 className="text-base font-semibold">{title}</h3>
        {open ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {open ? children : null}
    </div>
  );
}

export default function AdminFormsPage() {
  return (
    <ProtectedRoute roles={["admin", "editor"]} adminPermissions={["content"]}>
      <AdminSidebar>
        <FormsPageContent />
      </AdminSidebar>
    </ProtectedRoute>
  );
}

function SubmissionListButton({
  index,
  submission,
  setSelectedEntryId,
  deleteSubmissionMutation,
}: {
  index: number;
  submission: {
    id: string;
    data: Record<string, unknown>;
    createdAt: Date | null;
    formId: string;
    source: string | null;
  };
  setSelectedEntryId: React.Dispatch<React.SetStateAction<string | null>>;
  deleteSubmissionMutation: UseMutationResult<
    void,
    Error,
    { formId: string; submissionId: string },
    unknown
  >;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const name = getSubmissionDisplayName(submission);
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <article
      className="form-entry relative min-w-0 rounded-2xl border bg-white"
      style={{ animationDelay: `${Math.min(index, 6) * 45}ms` }}
    >
      <button
        type="button"
        onClick={() => setSelectedEntryId(submission.id)}
        className="flex h-full w-full flex-col rounded-2xl p-4 text-left focus-visible:ring-2 focus-visible:ring-primary sm:min-h-56 sm:p-5"
        data-testid={`card-form-entry-${submission.id}`}
      >
        <span className="flex w-full items-center gap-3 pr-8">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e1f5fa] text-sm font-bold text-[#086882]"
          >
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-semibold tracking-tight">{name}</span>
            <span className="mt-0.5 block truncate text-xs text-muted-foreground">
              {getSubmissionEmail(submission)}
            </span>
          </span>
        </span>
        <span className="my-4 line-clamp-3 break-words text-sm leading-relaxed text-[#354f5d] [overflow-wrap:anywhere]">
          {getSubmissionMessageExcerpt(submission)}
        </span>
        <span className="mt-auto flex w-full flex-wrap items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
          <span>{formatSubmissionDate(submission.createdAt)}</span>
          {submission.source && (
            <span className="max-w-24 truncate rounded-md bg-[#e1f5fa] px-2 py-1 text-[11px] text-[#006e89]">
              {submission.source}
            </span>
          )}
          <span className="ml-auto flex items-center gap-1 font-semibold text-[#006e89]">
            Open entry <ArrowUpRight className="h-4 w-4" />
          </span>
        </span>
      </button>
      <div className="absolute right-2 top-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => setConfirmOpen(true)}
          disabled={deleteSubmissionMutation.isPending}
          aria-label={`Delete entry from ${getSubmissionDisplayName(submission)}`}
          data-testid={`button-delete-form-entry-list-${submission.id}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
            <AlertDialogDescription>
              The entry from {getSubmissionDisplayName(submission)} will be permanently removed.
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() =>
                deleteSubmissionMutation.mutate({
                  formId: submission.formId,
                  submissionId: submission.id,
                })
              }
              data-testid={`button-confirm-delete-form-entry-${submission.id}`}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}

function SelectedSubmissionDetail({
  setSelectedEntryId,
  selectedSubmission,
  deleteSubmissionMutation,
  selectedEntriesFormId,
}: {
  setSelectedEntryId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedSubmission: {
    id: string;
    data: Record<string, unknown>;
    createdAt: Date | null;
    formId: string;
    source: string | null;
  };
  deleteSubmissionMutation: UseMutationResult<
    void,
    Error,
    { formId: string; submissionId: string },
    unknown
  >;
  selectedEntriesFormId: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/10 p-4">
        <div className="space-y-1">
          <Button
            type="button"
            variant="ghost"
            className="h-auto px-0 py-0 text-sm font-medium text-primary hover:bg-transparent hover:text-primary/80"
            onClick={() => setSelectedEntryId(null)}
            data-testid="button-back-to-form-entries"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Form Entries
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{getSubmissionDisplayName(selectedSubmission)}</p>
            <Badge variant="outline">{formatSubmissionDate(selectedSubmission.createdAt)}</Badge>
            {selectedSubmission.source ? (
              <Badge variant="secondary">{selectedSubmission.source}</Badge>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">{getSubmissionEmail(selectedSubmission)}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-destructive hover:text-destructive"
          onClick={() =>
            deleteSubmissionMutation.mutate({
              formId: selectedEntriesFormId,
              submissionId: selectedSubmission.id,
            })
          }
          disabled={deleteSubmissionMutation.isPending}
          data-testid={`button-delete-form-entry-${selectedSubmission.id}`}
        >
          <Trash2 className="mr-1.5 h-4 w-4" />
          Delete
        </Button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {Object.entries((selectedSubmission.data ?? {}) as Record<string, unknown>).map(
          ([key, value]) => (
            <div key={key} className="rounded-lg border bg-muted/10 p-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {key}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/90">
                {stringifySubmissionValue(value) || "—"}
              </p>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

function FieldLibraryPanel({
  groupedFieldLibrary,
  openGroups,
  setOpenGroups,
  addField,
  draggingFieldTypeRef,
  setDropIndex,
}: {
  groupedFieldLibrary: { items: FieldLibraryItem[]; key: "standard" | "advanced"; label: string }[];
  openGroups: Record<"standard" | "advanced", boolean>;
  setOpenGroups: React.Dispatch<React.SetStateAction<Record<"standard" | "advanced", boolean>>>;
  addField: (type: CmsFormFieldType, index?: number) => void;
  draggingFieldTypeRef: ReturnType<typeof useRef<CmsFormFieldType | null>>;
  setDropIndex: React.Dispatch<React.SetStateAction<number | null>>;
}) {
  return (
    <div className="space-y-5">
      {groupedFieldLibrary.map((group) => (
        <ToggleCardGroup
          key={group.key}
          title={group.label}
          open={openGroups[group.key]}
          onToggle={() =>
            setOpenGroups((current) => ({ ...current, [group.key]: !current[group.key] }))
          }
        >
          <div className="space-y-2">
            {group.items.map((item) => (
              <FieldLibraryCard
                key={item.type}
                item={item}
                onAdd={addField}
                onDragStart={(type) => {
                  draggingFieldTypeRef.current = type;
                }}
                onDragEnd={() => {
                  draggingFieldTypeRef.current = null;
                  setDropIndex(null);
                }}
              />
            ))}
          </div>
        </ToggleCardGroup>
      ))}
    </div>
  );
}

function ChoiceFieldSettings({
  addChoice,
  selectedField,
  updateFieldConfig,
  choiceKeys,
  updateChoice,
  removeChoice,
}: {
  addChoice: (fieldId: string) => void;
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
  choiceKeys: string[];
  updateChoice: (fieldId: string, optionId: string, updates: Partial<CmsFormFieldOption>) => void;
  removeChoice: (fieldId: string, optionId: string) => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
      <div className="flex items-center justify-between">
        <Label>Choices</Label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => addChoice(selectedField.id)}
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          Add Choice
        </Button>
      </div>

      {selectedField.type === "image-choice" ? (
        <div className="space-y-1.5">
          <Label>Selection Mode</Label>
          <Select
            value={selectedField.config?.selectionMode === "multiple" ? "multiple" : "single"}
            onValueChange={(value: "single" | "multiple") =>
              updateFieldConfig(selectedField.id, { selectionMode: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single">Single Choice</SelectItem>
              <SelectItem value="multiple">Multiple Choice</SelectItem>
            </SelectContent>
          </Select>
        </div>
      ) : null}

      {selectedField.type !== "select" && selectedField.type !== "multiselect" ? (
        <div className="space-y-1.5">
          <Label>Choice Layout</Label>
          <Select
            value={
              selectedField.config?.choiceLayout === "grid"
                ? "grid"
                : selectedField.config?.choiceLayout === "inline"
                  ? "inline"
                  : "stacked"
            }
            onValueChange={(value: "stacked" | "inline" | "grid") =>
              updateFieldConfig(selectedField.id, { choiceLayout: value })
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CHOICE_LAYOUT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <div className="space-y-3">
        {pairWithKeys(selectedField.options ?? [], choiceKeys).map(
          ({ item: option, key: choiceKey }, index) => (
            <div key={choiceKey} className="rounded-lg border bg-background p-3">
              <div className="grid gap-3">
                <div className="space-y-1.5">
                  <Label>Choice Label</Label>
                  <Input
                    value={option.label}
                    onChange={(event) =>
                      updateChoice(selectedField.id, option.value, { label: event.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Stored Value</Label>
                  <Input
                    value={option.value}
                    onChange={(event) =>
                      updateChoice(selectedField.id, option.value, {
                        value: slugify(event.target.value) || option.value,
                      })
                    }
                  />
                </div>
                {selectedField.type === "image-choice" ? (
                  <div className="space-y-1.5">
                    <Label>Choice Image</Label>
                    <CmsImageUpload
                      value={option.imageUrl ?? ""}
                      onChange={(value) =>
                        updateChoice(selectedField.id, option.value, { imageUrl: value ?? "" })
                      }
                      label="Choice image"
                    />
                  </div>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="justify-start text-destructive"
                  onClick={() => removeChoice(selectedField.id, option.value)}
                >
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Remove Choice
                </Button>
              </div>
            </div>
          ),
        )}
      </div>
    </div>
  );
}

function ListFieldSettings({
  addListColumn,
  selectedField,
  updateListColumn,
  removeListColumn,
  updateFieldConfig,
}: {
  addListColumn: (fieldId: string) => void;
  selectedField: CmsFormField;
  updateListColumn: (
    fieldId: string,
    columnId: string,
    updates: Partial<CmsFormListColumn>,
  ) => void;
  removeListColumn: (fieldId: string, columnId: string) => void;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
      <div className="flex items-center justify-between">
        <Label>List Columns</Label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => addListColumn(selectedField.id)}
        >
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          Add Column
        </Button>
      </div>
      <div className="space-y-3">
        {(selectedField.config?.listColumns ?? []).map((column) => (
          <div key={column.id} className="rounded-lg border bg-background p-3">
            <div className="grid gap-3">
              <div className="space-y-1.5">
                <Label>Column Label</Label>
                <Input
                  value={column.label}
                  onChange={(event) =>
                    updateListColumn(selectedField.id, column.id, { label: event.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Placeholder</Label>
                <Input
                  value={column.placeholder ?? ""}
                  onChange={(event) =>
                    updateListColumn(selectedField.id, column.id, {
                      placeholder: event.target.value,
                    })
                  }
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="justify-start text-destructive"
                onClick={() => removeListColumn(selectedField.id, column.id)}
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Remove Column
              </Button>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-1.5">
        <Label>Max Rows</Label>
        <Input
          type="number"
          min={1}
          value={String(selectedField.config?.maxRows ?? 10)}
          onChange={(event) =>
            updateFieldConfig(selectedField.id, { maxRows: Number(event.target.value) || 10 })
          }
        />
      </div>
    </div>
  );
}

function AddressFieldSettings({
  selectedField,
  updateFieldConfig,
}: {
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
      <div className="flex h-10 items-center rounded-md border px-3">
        <Switch
          checked={Boolean(selectedField.config?.showStreet2)}
          onCheckedChange={(checked) =>
            updateFieldConfig(selectedField.id, { showStreet2: checked })
          }
        />
        <span className="ml-3 text-sm text-muted-foreground">Include Street Address 2</span>
      </div>
      <div className="flex h-10 items-center rounded-md border px-3">
        <Switch
          checked={Boolean(selectedField.config?.showCountry)}
          onCheckedChange={(checked) =>
            updateFieldConfig(selectedField.id, { showCountry: checked })
          }
        />
        <span className="ml-3 text-sm text-muted-foreground">Include Country field</span>
      </div>
      <div className="space-y-1.5">
        <Label>Address Layout</Label>
        <Select
          value={selectedField.config?.addressLayout === "compact" ? "compact" : "stacked"}
          onValueChange={(value: "stacked" | "compact") =>
            updateFieldConfig(selectedField.id, { addressLayout: value })
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="stacked">Stacked</SelectItem>
            <SelectItem value="compact">Compact Grid</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function TimeFieldSettings({
  selectedField,
  updateFieldConfig,
}: {
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>Time Format</Label>
      <Select
        value={selectedField.config?.timeFormat === "24" ? "24" : "12"}
        onValueChange={(value: "12" | "24") =>
          updateFieldConfig(selectedField.id, { timeFormat: value })
        }
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="12">12-hour</SelectItem>
          <SelectItem value="24">24-hour</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function ConsentFieldSettings({
  selectedField,
  updateFieldConfig,
}: {
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
      <div className="space-y-1.5">
        <Label>Consent Label</Label>
        <Input
          value={String(selectedField.config?.consentCheckboxLabel ?? "")}
          onChange={(event) =>
            updateFieldConfig(selectedField.id, { consentCheckboxLabel: event.target.value })
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label>Consent Description</Label>
        <Textarea
          rows={3}
          value={String(selectedField.config?.consentDescription ?? "")}
          onChange={(event) =>
            updateFieldConfig(selectedField.id, { consentDescription: event.target.value })
          }
        />
      </div>
    </div>
  );
}

function PageBreakFieldSettings({
  selectedField,
  updateFieldConfig,
}: {
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
      <div className="space-y-1.5">
        <Label>Page Title</Label>
        <Input
          value={String(selectedField.config?.pageTitle ?? "")}
          onChange={(event) =>
            updateFieldConfig(selectedField.id, { pageTitle: event.target.value })
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label>Page Description</Label>
        <Textarea
          rows={2}
          value={String(selectedField.config?.pageDescription ?? "")}
          onChange={(event) =>
            updateFieldConfig(selectedField.id, { pageDescription: event.target.value })
          }
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Next Button Text</Label>
          <Input
            value={String(selectedField.config?.nextButtonText ?? "Next")}
            onChange={(event) =>
              updateFieldConfig(selectedField.id, { nextButtonText: event.target.value })
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label>Previous Button Text</Label>
          <Input
            value={String(selectedField.config?.previousButtonText ?? "Previous")}
            onChange={(event) =>
              updateFieldConfig(selectedField.id, { previousButtonText: event.target.value })
            }
          />
        </div>
      </div>
    </div>
  );
}

function HtmlFieldSettings({
  selectedField,
  updateFieldConfig,
}: {
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
}) {
  return (
    <div className="space-y-1.5 rounded-xl border bg-muted/20 p-4">
      <Label>HTML / Embed Code</Label>
      <Textarea
        rows={8}
        value={String(selectedField.config?.htmlContent ?? "")}
        onChange={(event) =>
          updateFieldConfig(selectedField.id, { htmlContent: event.target.value })
        }
        placeholder="<iframe ...></iframe>"
      />
      <p className="text-xs text-muted-foreground">
        Use this for custom instructions, trusted 3rd-party embeds, or raw HTML snippets inside a
        form.
      </p>
    </div>
  );
}

function SectionFieldSettings({
  selectedField,
  updateFieldConfig,
}: {
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
}) {
  return (
    <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
      <div className="space-y-1.5">
        <Label>Section Title</Label>
        <Input
          value={String(selectedField.config?.sectionTitle ?? "")}
          onChange={(event) =>
            updateFieldConfig(selectedField.id, { sectionTitle: event.target.value })
          }
        />
      </div>
      <div className="space-y-1.5">
        <Label>Section Subtitle</Label>
        <Textarea
          rows={2}
          value={String(selectedField.config?.sectionSubtitle ?? "")}
          onChange={(event) =>
            updateFieldConfig(selectedField.id, { sectionSubtitle: event.target.value })
          }
        />
      </div>
      <div className="flex h-10 items-center rounded-md border px-3">
        <Switch
          checked={Boolean(selectedField.config?.showDivider)}
          onCheckedChange={(checked) =>
            updateFieldConfig(selectedField.id, { showDivider: checked })
          }
        />
        <span className="ml-3 text-sm text-muted-foreground">Show horizontal rule</span>
      </div>
      <div className="space-y-1.5">
        <Label>Divider Color</Label>
        <Input
          type="color"
          value={String(selectedField.config?.dividerColor ?? "#e2e8f0")}
          onChange={(event) =>
            updateFieldConfig(selectedField.id, { dividerColor: event.target.value })
          }
        />
      </div>
    </div>
  );
}

function NameFieldSettings({
  selectedField,
  updateFieldConfig,
}: {
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>Name Format</Label>
      <Select
        value={selectedField.config?.nameFormat === "split" ? "split" : "full"}
        onValueChange={(value: "full" | "split") =>
          updateFieldConfig(selectedField.id, { nameFormat: value })
        }
      >
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="full">Full Name</SelectItem>
          <SelectItem value="split">First + Last Name</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function FormFieldCanvas({
  draft,
  dropIndex,
  setDropIndex,
  onDropFieldAtIndex,
  draggingFieldIdRef,
  setSelectedFieldId,
  selectedFieldId,
  removeField,
}: {
  draft: EditableForm;
  dropIndex: number | null;
  setDropIndex: React.Dispatch<React.SetStateAction<number | null>>;
  onDropFieldAtIndex: (index: number) => void;
  draggingFieldIdRef: ReturnType<typeof useRef<string | null>>;
  setSelectedFieldId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedFieldId: string | null;
  removeField: (fieldId: string) => void;
}) {
  return (
    <div
      className="rounded-xl border bg-muted/10 p-4"
      onDragOver={(event) => {
        event.preventDefault();
        if (draft.fields.length > 0 && dropIndex === null) {
          setDropIndex(draft.fields.length);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDropFieldAtIndex(dropIndex ?? draft.fields.length);
      }}
    >
      {draft.fields.length === 0 ? (
        <div
          className="rounded-lg border border-dashed px-6 py-12 text-center text-sm text-muted-foreground"
          onDragOver={(event) => {
            event.preventDefault();
            setDropIndex(0);
          }}
          onDrop={(event) => {
            event.preventDefault();
            onDropFieldAtIndex(0);
          }}
        >
          Drag a field from the right sidebar or click one there to start building this form.
        </div>
      ) : (
        <div className="space-y-3">
          {draft.fields.map((field, index) => {
            const libraryItem = getFieldLibraryItem(field.type);
            const Icon = libraryItem?.icon ?? PanelTopOpen;

            return (
              <div key={field.id} className="space-y-3">
                <div
                  className={cn(
                    "h-2 rounded-full transition-colors",
                    dropIndex === index ? "bg-primary/40" : "bg-transparent",
                  )}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDropIndex(index);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    onDropFieldAtIndex(index);
                  }}
                />
                <div
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", field.id);
                    draggingFieldIdRef.current = field.id;
                  }}
                  onDragEnd={() => {
                    draggingFieldIdRef.current = null;
                    setDropIndex(null);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDropIndex(index);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    onDropFieldAtIndex(index);
                  }}
                  onClick={() => setSelectedFieldId(field.id)}
                  onKeyDown={onActivateKey(() => setSelectedFieldId(field.id))}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selectedFieldId === field.id}
                  className={cn(
                    "rounded-xl border bg-background p-4 transition-colors",
                    selectedFieldId === field.id
                      ? "border-primary ring-2 ring-primary/10"
                      : "hover:bg-muted/20",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <GripVertical className="mt-0.5 h-4 w-4 text-muted-foreground" />
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold">{field.label || "Untitled Field"}</p>
                          <Badge variant="outline" className="text-[10px] uppercase">
                            {field.type}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {fieldSubtitle(field)} •{" "}
                          {field.width === "half" ? "Half width" : "Full width"}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove field"
                      onClick={(event) => {
                        event.stopPropagation();
                        removeField(field.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
          <div
            className={cn(
              "h-2 rounded-full transition-colors",
              dropIndex === draft.fields.length ? "bg-primary/40" : "bg-transparent",
            )}
            onDragOver={(event) => {
              event.preventDefault();
              setDropIndex(draft.fields.length);
            }}
            onDrop={(event) => {
              event.preventDefault();
              onDropFieldAtIndex(draft.fields.length);
            }}
          />
        </div>
      )}
    </div>
  );
}

function FormSettingsHeader({
  draft,
  publicFormLink,
  toast,
  deleteMutation,
  editorLock,
  formSettingsOpen,
  setFormSettingsOpen,
}: {
  draft: EditableForm;
  publicFormLink: string;
  toast: ReturnType<typeof useToast>["toast"];
  deleteMutation: UseMutationResult<void, Error, string, unknown>;
  editorLock: ReturnType<typeof useEditorLock>;
  formSettingsOpen: boolean;
  setFormSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <CardHeader className="flex flex-row items-start justify-between gap-4">
      <div>
        <CardTitle className="text-base">Form Settings</CardTitle>
        <CardDescription>
          Control the form identity, success behavior, and Mailchimp mapping.
        </CardDescription>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={async () => {
            if (!draft.isActive || !publicFormLink) return;
            try {
              await navigator.clipboard.writeText(publicFormLink);
              toast({ title: "Form link copied" });
            } catch {
              toast({
                title: "Unable to copy link",
                description: "Please copy the public form URL manually.",
                variant: "destructive",
              });
            }
          }}
          disabled={!draft.isActive || !publicFormLink}
        >
          <Copy className="mr-2 h-4 w-4" />
          Copy Form Link
        </Button>
        {!draft.isSystem ? (
          <Button
            type="button"
            variant="outline"
            className="text-destructive"
            onClick={() => deleteMutation.mutate(draft.id)}
            disabled={
              deleteMutation.isPending || draft.id.startsWith("draft-") || editorLock.isReadOnly
            }
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={formSettingsOpen ? "Collapse form settings" : "Expand form settings"}
          onClick={() => setFormSettingsOpen((current) => !current)}
        >
          {formSettingsOpen ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </div>
    </CardHeader>
  );
}

function FormListButton({
  form,
  handleSelectForm,
  active,
}: {
  form: CmsForm;
  handleSelectForm: (form: CmsForm) => void;
  active: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => handleSelectForm(form)}
      className={cn(
        "w-full rounded-lg border px-3 py-3 text-left transition-colors",
        active ? "border-primary bg-primary/5" : "hover:bg-muted/40",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{form.name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{form.slug}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {form.isSystem ? <Badge variant="secondary">System</Badge> : null}
          <Badge variant={form.isActive ? "default" : "outline"}>
            {form.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </div>
    </button>
  );
}

function FormEntriesTab({
  activeForms,
  setRequestedEntriesFormId,
  setSelectedEntryId,
  selectedEntriesFormId,
  submissions,
  isSubmissionsLoading,
  selectedSubmission,
  deleteSubmissionMutation,
}: {
  activeForms: CmsForm[];
  setRequestedEntriesFormId: React.Dispatch<React.SetStateAction<string | null>>;
  setSelectedEntryId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedEntriesFormId: string | null;
  submissions: CmsFormSubmission[];
  isSubmissionsLoading: ReturnType<typeof useQuery<CmsFormSubmission[]>>["isLoading"];
  selectedSubmission: {
    id: string;
    data: Record<string, unknown>;
    createdAt: Date | null;
    formId: string;
    source: string | null;
  } | null;
  deleteSubmissionMutation: UseMutationResult<
    void,
    Error,
    { formId: string; submissionId: string },
    unknown
  >;
}) {
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const matches = query
    ? submissions.filter(
        (submission) =>
          Object.values(submission.data ?? {}).some((value) =>
            stringifySubmissionValue(value).toLowerCase().includes(query),
          ) || getSubmissionDisplayName(submission).toLowerCase().includes(query),
      )
    : submissions;

  return (
    <TabsContent value="entries" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <h2 className="flex w-full items-center gap-2 font-heading text-xl font-bold tracking-tight sm:w-auto">
          Entries
          <span
            aria-live="polite"
            className="rounded-lg bg-[#d9f1fa] px-2 py-1 text-xs font-semibold text-[#006e89]"
          >
            {matches.length}
          </span>
        </h2>
        <Select
          value={selectedEntriesFormId ?? ""}
          disabled={!activeForms.length}
          onValueChange={(id) => {
            setSearch("");
            setRequestedEntriesFormId(id);
            setSelectedEntryId(null);
          }}
        >
          <SelectTrigger
            aria-label="Active forms"
            className="mr-auto h-10 min-w-0 flex-1 gap-2 rounded-xl bg-white px-2 text-xs font-semibold sm:max-w-56 sm:px-3 sm:text-sm"
          >
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <SelectValue placeholder="No active forms">
              {activeForms.find((form) => form.id === selectedEntriesFormId)?.name}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {activeForms.map((form) => (
              <SelectItem
                key={form.id}
                value={form.id}
                data-testid={`button-select-form-entries-${form.id}`}
                textValue={form.name}
              >
                {form.name}
                <span className="ml-2 text-xs text-muted-foreground">
                  {" "}
                  {form.slug} · {form.kind}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <label
          className={cn(
            "relative md:w-48",
            search
              ? "max-md:order-last max-md:w-full"
              : "max-md:w-10 max-md:focus-within:order-last max-md:focus-within:w-full",
          )}
        >
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search entries"
            placeholder="Search entries"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-10 rounded-xl bg-white pl-9 max-md:placeholder:text-transparent max-md:focus:placeholder:text-muted-foreground"
          />
        </label>
        <Button
          type="button"
          variant="outline"
          className="h-10 rounded-xl bg-white px-3 text-xs sm:text-sm"
          title="Export all entries for this form"
          onClick={() => {
            if (!selectedEntriesFormId || submissions.length === 0) return;
            const selectedForm = activeForms.find((form) => form.id === selectedEntriesFormId);
            const csv = buildSubmissionCsv(submissions);
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement("a");
            anchor.href = url;
            anchor.download = `${selectedForm?.slug ?? "form"}-entries.csv`;
            anchor.click();
            URL.revokeObjectURL(url);
          }}
          disabled={!selectedEntriesFormId || submissions.length === 0}
          data-testid="button-export-form-entries"
        >
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>
      {!selectedEntriesFormId ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          No active forms are available yet.
        </div>
      ) : isSubmissionsLoading ? (
        <div className="space-y-3">
          <Card className="border-dashed">
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              Loading form entries…
            </CardContent>
          </Card>
        </div>
      ) : submissions.length === 0 ? (
        <div className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          No entries have been submitted for this form yet.
        </div>
      ) : matches.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">No matching entries.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {matches.map((submission, index) => (
            <SubmissionListButton
              key={submission.id}
              index={index}
              submission={submission}
              setSelectedEntryId={setSelectedEntryId}
              deleteSubmissionMutation={deleteSubmissionMutation}
            />
          ))}
        </div>
      )}
      {selectedSubmission && selectedEntriesFormId && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setSelectedEntryId(null);
          }}
        >
          <DialogContent
            aria-describedby={undefined}
            className="max-h-[90dvh] w-[94vw] max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 pt-10 [overflow-wrap:anywhere] sm:p-6 sm:pt-10"
          >
            <DialogTitle className="sr-only">Form entry</DialogTitle>
            <SelectedSubmissionDetail
              setSelectedEntryId={setSelectedEntryId}
              selectedSubmission={selectedSubmission}
              deleteSubmissionMutation={deleteSubmissionMutation}
              selectedEntriesFormId={selectedEntriesFormId}
            />
          </DialogContent>
        </Dialog>
      )}
    </TabsContent>
  );
}

const NO_PLACEHOLDER_TYPES = new Set<CmsFormFieldType>([
  "section",
  "page",
  "html",
  "consent",
  "hidden",
  "checkbox",
  "radio",
  "select",
  "multiselect",
  "image-choice",
  "list",
]);
const NO_HELP_TEXT_TYPES = new Set<CmsFormFieldType>(["html", "section", "page", "hidden"]);

function supportsPlaceholder(type: CmsFormFieldType) {
  return !NO_PLACEHOLDER_TYPES.has(type);
}

function supportsHelpText(type: CmsFormFieldType) {
  return !NO_HELP_TEXT_TYPES.has(type);
}

function supportsRequiredAndWidth(type: CmsFormFieldType) {
  return !isStructuralField(type) && type !== "hidden";
}

function FieldBasicsSettings({
  selectedField,
  updateField,
  replaceFieldType,
}: {
  selectedField: CmsFormField;
  updateField: (fieldId: string, updates: Partial<CmsFormField>) => void;
  replaceFieldType: (fieldId: string, type: CmsFormFieldType) => void;
}) {
  return (
    <>
      <div className="space-y-1.5">
        <Label>Label</Label>
        <Input
          value={selectedField.label}
          onChange={(event) => updateField(selectedField.id, { label: event.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        <Label>Field Key</Label>
        <Input
          value={selectedField.key}
          onChange={(event) =>
            updateField(selectedField.id, { key: slugify(event.target.value) || selectedField.key })
          }
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Field Type</Label>
          <Select
            value={selectedField.type}
            onValueChange={(value: CmsFormFieldType) => replaceFieldType(selectedField.id, value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FIELD_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {supportsRequiredAndWidth(selectedField.type) ? (
          <div className="space-y-1.5">
            <Label>Width</Label>
            <Select
              value={selectedField.width}
              onValueChange={(value: "full" | "half") =>
                updateField(selectedField.id, { width: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Full Width</SelectItem>
                <SelectItem value="half">Half Width</SelectItem>
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>

      {supportsPlaceholder(selectedField.type) ? (
        <div className="space-y-1.5">
          <Label>Placeholder</Label>
          <Input
            value={selectedField.placeholder ?? ""}
            onChange={(event) => updateField(selectedField.id, { placeholder: event.target.value })}
          />
        </div>
      ) : null}

      {supportsHelpText(selectedField.type) ? (
        <div className="space-y-1.5">
          <Label>Help Text</Label>
          <Textarea
            rows={2}
            value={selectedField.helpText ?? ""}
            onChange={(event) => updateField(selectedField.id, { helpText: event.target.value })}
          />
        </div>
      ) : null}

      {supportsRequiredAndWidth(selectedField.type) ? (
        <div className="flex h-10 items-center rounded-md border px-3">
          <Switch
            checked={Boolean(selectedField.required)}
            onCheckedChange={(checked) => updateField(selectedField.id, { required: checked })}
          />
          <span className="ml-3 text-sm text-muted-foreground">Required field</span>
        </div>
      ) : null}
    </>
  );
}

type FieldConfigSettingsProps = {
  selectedField: CmsFormField;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
};

function HiddenFieldSettings({ selectedField, updateFieldConfig }: FieldConfigSettingsProps) {
  return (
    <div className="space-y-1.5 rounded-xl border bg-muted/20 p-4">
      <Label>Default Value</Label>
      <Input
        value={String(selectedField.config?.defaultValue ?? "")}
        onChange={(event) =>
          updateFieldConfig(selectedField.id, { defaultValue: event.target.value })
        }
      />
    </div>
  );
}

const SIMPLE_FIELD_TYPE_SETTINGS: Partial<
  Record<CmsFormFieldType, (props: FieldConfigSettingsProps) => ReactElement>
> = {
  name: NameFieldSettings,
  section: SectionFieldSettings,
  html: HtmlFieldSettings,
  page: PageBreakFieldSettings,
  hidden: HiddenFieldSettings,
  consent: ConsentFieldSettings,
  time: TimeFieldSettings,
  address: AddressFieldSettings,
};

function SelectedFieldInspector({
  setSelectedFieldId,
  selectedFieldLibraryItem,
  selectedField,
  updateField,
  replaceFieldType,
  updateFieldConfig,
  addListColumn,
  updateListColumn,
  removeListColumn,
  addChoice,
  choiceKeys,
  updateChoice,
  removeChoice,
}: {
  setSelectedFieldId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedFieldLibraryItem: FieldLibraryItem | null | undefined;
  selectedField: CmsFormField;
  updateField: (fieldId: string, updates: Partial<CmsFormField>) => void;
  replaceFieldType: (fieldId: string, type: CmsFormFieldType) => void;
  updateFieldConfig: (fieldId: string, updates: Partial<CmsFormFieldConfig>) => void;
  addListColumn: (fieldId: string) => void;
  updateListColumn: (
    fieldId: string,
    columnId: string,
    updates: Partial<CmsFormListColumn>,
  ) => void;
  removeListColumn: (fieldId: string, columnId: string) => void;
  addChoice: (fieldId: string) => void;
  choiceKeys: string[];
  updateChoice: (fieldId: string, optionId: string, updates: Partial<CmsFormFieldOption>) => void;
  removeChoice: (fieldId: string, optionId: string) => void;
}) {
  const TypeSettings = SIMPLE_FIELD_TYPE_SETTINGS[selectedField.type];

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="w-full justify-center"
        onClick={() => setSelectedFieldId(null)}
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Fields
      </Button>
      <div className="flex items-start gap-3 rounded-xl border bg-muted/20 p-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {selectedFieldLibraryItem ? (
              <selectedFieldLibraryItem.icon className="h-4.5 w-4.5" />
            ) : (
              <PanelTopOpen className="h-4.5 w-4.5" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">
              {selectedField.label || "Untitled Field"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {selectedFieldLibraryItem?.label ?? selectedField.type}
            </p>
          </div>
        </div>
      </div>
      <FieldBasicsSettings
        selectedField={selectedField}
        updateField={updateField}
        replaceFieldType={replaceFieldType}
      />

      {TypeSettings ? (
        <TypeSettings selectedField={selectedField} updateFieldConfig={updateFieldConfig} />
      ) : null}

      {selectedField.type === "list" ? (
        <ListFieldSettings
          addListColumn={addListColumn}
          selectedField={selectedField}
          updateListColumn={updateListColumn}
          removeListColumn={removeListColumn}
          updateFieldConfig={updateFieldConfig}
        />
      ) : null}

      {supportsChoices(selectedField.type) ? (
        <ChoiceFieldSettings
          addChoice={addChoice}
          selectedField={selectedField}
          updateFieldConfig={updateFieldConfig}
          choiceKeys={choiceKeys}
          updateChoice={updateChoice}
          removeChoice={removeChoice}
        />
      ) : null}
    </>
  );
}

function FormSettingsFields({
  draft,
  updateDraft,
  publicFormLink,
}: {
  draft: EditableForm;
  updateDraft: (updater: (current: EditableForm) => EditableForm) => void;
  publicFormLink: string;
}) {
  return (
    <CardContent className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Name</Label>
          <Input
            value={draft.name}
            onChange={(event) =>
              updateDraft((current) => ({
                ...current,
                name: event.target.value,
                slug:
                  current.id.startsWith("draft-") &&
                  (!current.slug || current.slug.startsWith("form-"))
                    ? slugify(event.target.value)
                    : current.slug,
              }))
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label>Slug</Label>
          <Input
            value={draft.slug}
            onChange={(event) =>
              updateDraft((current) => ({ ...current, slug: slugify(event.target.value) }))
            }
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Public Form Link</Label>
        <Input
          value={
            draft.isActive
              ? publicFormLink
              : "Activate this form to generate a shareable public link."
          }
          readOnly
        />
        <p className="text-xs text-muted-foreground">
          Shared links open a minimal standalone form page with the company logo and no site
          navigation.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Form Type</Label>
          <Select
            value={draft.kind}
            onValueChange={(value: CmsFormKind) =>
              updateDraft((current) => ({ ...current, kind: value }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {KIND_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Active</Label>
          <div className="flex h-10 items-center rounded-md border px-3">
            <Switch
              checked={draft.isActive}
              onCheckedChange={(checked) =>
                updateDraft((current) => ({ ...current, isActive: checked }))
              }
            />
            <span className="ml-3 text-sm text-muted-foreground">
              {draft.isActive ? "Form is live and embeddable" : "Form is hidden from public usage"}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Description</Label>
        <Textarea
          rows={3}
          value={draft.description ?? ""}
          onChange={(event) =>
            updateDraft((current) => ({ ...current, description: event.target.value }))
          }
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Submit Button Text</Label>
          <Input
            value={String(draft.settings.submitButtonText ?? "Submit")}
            onChange={(event) =>
              updateDraft((current) => ({
                ...current,
                settings: { ...current.settings, submitButtonText: event.target.value },
              }))
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label>Success Message</Label>
          <Textarea
            rows={2}
            value={String(draft.settings.successMessage ?? "")}
            onChange={(event) =>
              updateDraft((current) => ({
                ...current,
                settings: { ...current.settings, successMessage: event.target.value },
              }))
            }
          />
        </div>
      </div>

      <div className="space-y-4 rounded-xl border bg-muted/20 p-4">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-primary" />
          <div>
            <p className="text-sm font-semibold">Mailchimp Routing</p>
            <p className="text-xs text-muted-foreground">
              Each form owns its own Mailchimp tag. Credentials stay in Integrations.
            </p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Mailchimp Enabled</Label>
            <div className="flex h-10 items-center rounded-md border px-3">
              <Switch
                checked={Boolean(draft.settings.mailchimpEnabled)}
                onCheckedChange={(checked) =>
                  updateDraft((current) => ({
                    ...current,
                    settings: { ...current.settings, mailchimpEnabled: checked },
                  }))
                }
              />
              <span className="ml-3 text-sm text-muted-foreground">
                Sync submissions to Mailchimp
              </span>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Mailchimp Tag</Label>
            <Input
              value={String(draft.settings.mailchimpTag ?? "")}
              onChange={(event) =>
                updateDraft((current) => ({
                  ...current,
                  settings: { ...current.settings, mailchimpTag: event.target.value },
                }))
              }
              placeholder="Glass & Door Pro Newsletter"
            />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex h-10 items-center rounded-md border px-3">
            <Switch
              checked={Boolean(draft.settings.notifyAdmins)}
              onCheckedChange={(checked) =>
                updateDraft((current) => ({
                  ...current,
                  settings: { ...current.settings, notifyAdmins: checked },
                }))
              }
            />
            <span className="ml-3 text-sm text-muted-foreground">Email admins on submission</span>
          </div>
          <div className="flex h-10 items-center rounded-md border px-3">
            <Switch
              checked={Boolean(draft.settings.storeAsContactMessage)}
              onCheckedChange={(checked) =>
                updateDraft((current) => ({
                  ...current,
                  settings: { ...current.settings, storeAsContactMessage: checked },
                }))
              }
            />
            <span className="ml-3 text-sm text-muted-foreground">Store in contact inbox</span>
          </div>
        </div>
      </div>
    </CardContent>
  );
}

function updateFormField(
  form: EditableForm,
  fieldId: string,
  transform: (field: CmsFormField) => CmsFormField,
): EditableForm {
  return {
    ...form,
    fields: form.fields.map((field) =>
      field.id === fieldId ? normalizeField(transform(field)) : field,
    ),
  };
}

function withFieldType(field: CmsFormField, type: CmsFormFieldType): CmsFormField {
  return {
    ...field,
    type,
    options: createDefaultOptions(type),
    config: cmsFormFieldConfigSchema.parse(createDefaultConfig(type)),
    width: isFullWidthField(type) ? "full" : "half",
    required: !isStructuralField(type) && type !== "hidden" ? field.required : false,
  };
}

function listColumnsOf(field: CmsFormField | null) {
  return Array.isArray(field?.config?.listColumns) ? field.config.listColumns : [];
}

/** Draft-editing operations for the form builder's fields, choices, and list columns. */
function useFormFieldEditing({
  draft,
  setDraft,
  selectedField,
  selectedFieldId,
  setSelectedFieldId,
  setDropIndex,
  draggingFieldTypeRef,
  draggingFieldIdRef,
}: {
  draft: EditableForm | null;
  setDraft: React.Dispatch<React.SetStateAction<EditableForm | null>>;
  selectedField: CmsFormField | null;
  selectedFieldId: string | null;
  setSelectedFieldId: (id: string | null) => void;
  setDropIndex: (index: number | null) => void;
  draggingFieldTypeRef: React.MutableRefObject<CmsFormFieldType | null>;
  draggingFieldIdRef: React.MutableRefObject<string | null>;
}) {
  const updateDraft = (updater: (current: EditableForm) => EditableForm) => {
    setDraft((current) => (current ? updater(current) : current));
  };
  const editField = (fieldId: string, transform: (field: CmsFormField) => CmsFormField) => {
    updateDraft((current) => updateFormField(current, fieldId, transform));
  };

  const updateField = (fieldId: string, updates: Partial<CmsFormField>) =>
    editField(fieldId, (field) => ({ ...field, ...updates }));

  const updateFieldConfig = (fieldId: string, updates: Partial<CmsFormFieldConfig>) =>
    editField(fieldId, (field) => ({ ...field, config: { ...(field.config ?? {}), ...updates } }));

  const replaceFieldType = (fieldId: string, type: CmsFormFieldType) =>
    editField(fieldId, (field) => withFieldType(field, type));

  const addField = (type: CmsFormFieldType, index?: number) => {
    if (!draft) return;
    const field = createField(type);
    updateDraft((current) => {
      const insertAt = typeof index === "number" ? index : current.fields.length;
      const nextFields = [...current.fields];
      nextFields.splice(insertAt, 0, field);
      return { ...current, fields: nextFields };
    });
    setSelectedFieldId(field.id);
  };

  const removeField = (fieldId: string) => {
    updateDraft((current) => ({
      ...current,
      fields: current.fields.filter((field) => field.id !== fieldId),
    }));
    if (selectedFieldId === fieldId) {
      setSelectedFieldId(null);
    }
  };

  const updateChoice = (fieldId: string, optionId: string, updates: Partial<CmsFormFieldOption>) =>
    editField(fieldId, (field) => ({
      ...field,
      options: (field.options ?? []).map((option) =>
        option.value === optionId ? { ...option, ...updates } : option,
      ),
    }));

  const addChoice = (fieldId: string) =>
    editField(fieldId, (field) => ({
      ...field,
      options: [
        ...(field.options ?? []),
        {
          label: "New Option",
          value: slugify(`new-option-${generateId().slice(0, 4)}`),
          imageUrl: "",
        },
      ],
    }));

  const removeChoice = (fieldId: string, optionId: string) =>
    editField(fieldId, (field) => ({
      ...field,
      options: (field.options ?? []).filter((option) => option.value !== optionId),
    }));

  const addListColumn = (fieldId: string) => {
    const nextColumn: CmsFormListColumn = { id: generateId(), label: "Column", placeholder: "" };
    updateFieldConfig(fieldId, { listColumns: [...listColumnsOf(selectedField), nextColumn] });
  };

  const updateListColumn = (
    fieldId: string,
    columnId: string,
    updates: Partial<CmsFormListColumn>,
  ) =>
    updateFieldConfig(fieldId, {
      listColumns: listColumnsOf(selectedField).map((column) =>
        column.id === columnId ? { ...column, ...updates } : column,
      ),
    });

  const removeListColumn = (fieldId: string, columnId: string) =>
    updateFieldConfig(fieldId, {
      listColumns: listColumnsOf(selectedField).filter((column) => column.id !== columnId),
    });

  const moveDraggedField = (fieldId: string, index: number) => {
    const currentIndex = draft?.fields.findIndex((field) => field.id === fieldId) ?? -1;
    if (currentIndex === -1) return;
    updateDraft((current) => ({
      ...current,
      fields: moveItem(current.fields, currentIndex, index),
    }));
    setSelectedFieldId(fieldId);
  };

  const onDropFieldAtIndex = (index: number) => {
    const draggedType = draggingFieldTypeRef.current;
    const draggedFieldId = draggingFieldIdRef.current;
    if (draggedType) {
      addField(draggedType, index);
    } else if (draggedFieldId) {
      moveDraggedField(draggedFieldId, index);
    }

    draggingFieldTypeRef.current = null;
    draggingFieldIdRef.current = null;
    setDropIndex(null);
  };

  return {
    updateDraft,
    updateField,
    updateFieldConfig,
    replaceFieldType,
    addField,
    removeField,
    updateChoice,
    addChoice,
    removeChoice,
    addListColumn,
    updateListColumn,
    removeListColumn,
    onDropFieldAtIndex,
  };
}

function toFormSavePayload(form: EditableForm) {
  return {
    name: form.name,
    slug: form.slug,
    description: form.description,
    kind: form.kind,
    isSystem: form.isSystem,
    isActive: form.isActive,
    fields: form.fields,
    settings: form.settings,
  };
}

/** Entries tab state: which active form's submissions are shown and the selected entry. */
function useFormEntries(forms: CmsForm[]) {
  const { toast } = useToast();
  const [requestedEntriesFormId, setRequestedEntriesFormId] = useState<string | null>(null);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  const activeForms = useMemo(() => forms.filter((form) => form.isActive), [forms]);
  const selectedEntriesFormId = activeForms.some((form) => form.id === requestedEntriesFormId)
    ? requestedEntriesFormId
    : (activeForms[0]?.id ?? null);

  const { data: submissions = [], isLoading: isSubmissionsLoading } = useQuery<CmsFormSubmission[]>(
    {
      queryKey: ["/api/admin/forms", selectedEntriesFormId, "submissions"],
      enabled: Boolean(selectedEntriesFormId),
      queryFn: async () => {
        const response = await fetch(`/api/admin/forms/${selectedEntriesFormId}/submissions`, {
          credentials: "include",
        });
        if (!response.ok) {
          throw new Error("Failed to load form entries.");
        }
        return response.json();
      },
    },
  );

  const selectedSubmission = useMemo(
    () => submissions.find((submission) => submission.id === selectedEntryId) ?? null,
    [selectedEntryId, submissions],
  );

  const deleteSubmissionMutation = useMutation({
    mutationFn: async ({ formId, submissionId }: { formId: string; submissionId: string }) => {
      await apiRequest("DELETE", `/api/admin/forms/${formId}/submissions/${submissionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["/api/admin/forms", selectedEntriesFormId, "submissions"],
      });
      toast({ title: "Entry deleted" });
    },
    onError: (error: Error) => {
      toast({
        title: "Unable to delete entry",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    activeForms,
    selectedEntriesFormId,
    setRequestedEntriesFormId,
    setSelectedEntryId,
    submissions,
    isSubmissionsLoading,
    selectedSubmission,
    deleteSubmissionMutation,
  };
}

function FieldInspectorCard({
  selectedField,
  setSelectedFieldId,
  selectedFieldLibraryItem,
  updateField,
  replaceFieldType,
  updateFieldConfig,
  addListColumn,
  updateListColumn,
  removeListColumn,
  addChoice,
  choiceKeys,
  updateChoice,
  removeChoice,
  groupedFieldLibrary,
  openGroups,
  setOpenGroups,
  addField,
  draggingFieldTypeRef,
  setDropIndex,
}: {
  selectedField: CmsFormField | null;
  setSelectedFieldId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedFieldLibraryItem: FieldLibraryItem | null | undefined;
  updateField: ReturnType<typeof useFormFieldEditing>["updateField"];
  replaceFieldType: ReturnType<typeof useFormFieldEditing>["replaceFieldType"];
  updateFieldConfig: ReturnType<typeof useFormFieldEditing>["updateFieldConfig"];
  addListColumn: ReturnType<typeof useFormFieldEditing>["addListColumn"];
  updateListColumn: ReturnType<typeof useFormFieldEditing>["updateListColumn"];
  removeListColumn: ReturnType<typeof useFormFieldEditing>["removeListColumn"];
  addChoice: ReturnType<typeof useFormFieldEditing>["addChoice"];
  choiceKeys: string[];
  updateChoice: ReturnType<typeof useFormFieldEditing>["updateChoice"];
  removeChoice: ReturnType<typeof useFormFieldEditing>["removeChoice"];
  groupedFieldLibrary: { items: FieldLibraryItem[]; key: "standard" | "advanced"; label: string }[];
  openGroups: Record<"standard" | "advanced", boolean>;
  setOpenGroups: React.Dispatch<React.SetStateAction<Record<"standard" | "advanced", boolean>>>;
  addField: ReturnType<typeof useFormFieldEditing>["addField"];
  draggingFieldTypeRef: ReturnType<typeof useRef<CmsFormFieldType | null>>;
  setDropIndex: React.Dispatch<React.SetStateAction<number | null>>;
}) {
  return (
    <Card className="h-fit 2xl:sticky 2xl:top-24">
      <CardHeader>
        <CardTitle className="text-base">
          {selectedField ? "Field Settings" : "Add Fields"}
        </CardTitle>
        <CardDescription>
          {selectedField
            ? "Update the selected field’s labels, behavior, and advanced configuration here."
            : "Standard and advanced fields live here. Click or drag them into the form canvas."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {selectedField ? (
          <SelectedFieldInspector
            setSelectedFieldId={setSelectedFieldId}
            selectedFieldLibraryItem={selectedFieldLibraryItem}
            selectedField={selectedField}
            updateField={updateField}
            replaceFieldType={replaceFieldType}
            updateFieldConfig={updateFieldConfig}
            addListColumn={addListColumn}
            updateListColumn={updateListColumn}
            removeListColumn={removeListColumn}
            addChoice={addChoice}
            choiceKeys={choiceKeys}
            updateChoice={updateChoice}
            removeChoice={removeChoice}
          />
        ) : (
          <FieldLibraryPanel
            groupedFieldLibrary={groupedFieldLibrary}
            openGroups={openGroups}
            setOpenGroups={setOpenGroups}
            addField={addField}
            draggingFieldTypeRef={draggingFieldTypeRef}
            setDropIndex={setDropIndex}
          />
        )}
      </CardContent>
    </Card>
  );
}

function FormFieldsCard({
  draft,
  dropIndex,
  setDropIndex,
  onDropFieldAtIndex,
  draggingFieldIdRef,
  setSelectedFieldId,
  selectedFieldId,
  removeField,
}: {
  draft: EditableForm;
  dropIndex: number | null;
  setDropIndex: React.Dispatch<React.SetStateAction<number | null>>;
  onDropFieldAtIndex: ReturnType<typeof useFormFieldEditing>["onDropFieldAtIndex"];
  draggingFieldIdRef: ReturnType<typeof useRef<string | null>>;
  setSelectedFieldId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedFieldId: string | null;
  removeField: ReturnType<typeof useFormFieldEditing>["removeField"];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Form Canvas</CardTitle>
        <CardDescription>
          Drag fields into order here. Select a field to edit its settings in the right sidebar.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormFieldCanvas
          draft={draft}
          dropIndex={dropIndex}
          setDropIndex={setDropIndex}
          onDropFieldAtIndex={onDropFieldAtIndex}
          draggingFieldIdRef={draggingFieldIdRef}
          setSelectedFieldId={setSelectedFieldId}
          selectedFieldId={selectedFieldId}
          removeField={removeField}
        />
      </CardContent>
    </Card>
  );
}

function FormSettingsCard({
  draft,
  publicFormLink,
  toast,
  deleteMutation,
  editorLock,
  formSettingsOpen,
  setFormSettingsOpen,
  updateDraft,
}: {
  draft: EditableForm;
  publicFormLink: string;
  toast: ReturnType<typeof useToast>["toast"];
  deleteMutation: UseMutationResult<void, Error, string, unknown>;
  editorLock: ReturnType<typeof useLockedResourceEditor>["editorLock"];
  formSettingsOpen: boolean;
  setFormSettingsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  updateDraft: ReturnType<typeof useFormFieldEditing>["updateDraft"];
}) {
  return (
    <Card>
      <FormSettingsHeader
        draft={draft}
        publicFormLink={publicFormLink}
        toast={toast}
        deleteMutation={deleteMutation}
        editorLock={editorLock}
        formSettingsOpen={formSettingsOpen}
        setFormSettingsOpen={setFormSettingsOpen}
      />
      {formSettingsOpen ? (
        <FormSettingsFields
          draft={draft}
          updateDraft={updateDraft}
          publicFormLink={publicFormLink}
        />
      ) : null}
    </Card>
  );
}

function FormsListCard({
  isLoading,
  forms,
  selectedFormId,
  handleSelectForm,
}: {
  isLoading: ReturnType<typeof useQuery<CmsForm[]>>["isLoading"];
  forms: CmsForm[];
  selectedFormId: string | null;
  handleSelectForm: (form: CmsForm) => void;
}) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="text-base">Form Library</CardTitle>
        <CardDescription>
          Quote forms, contact forms, and reusable embeds all live here.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading forms…</p>
        ) : (
          forms.map((form) => {
            const active = selectedFormId === form.id;
            return (
              <FormListButton
                key={form.id}
                form={form}
                handleSelectForm={handleSelectForm}
                active={active}
              />
            );
          })
        )}
      </CardContent>
    </Card>
  );
}

function FormsPageHeader({
  activeTab,
  draft,
  saveState,
  saveMutation,
  editorLock,
  handleCreateForm,
}: {
  activeTab: "builder" | "entries";
  draft: EditableForm | null;
  saveState: ReturnType<typeof useEditorSaveState>;
  saveMutation: UseMutationResult<CmsForm, Error, EditableForm, unknown>;
  editorLock: ReturnType<typeof useLockedResourceEditor>["editorLock"];
  handleCreateForm: () => void;
}) {
  return (
    <div className="forms-hero relative isolate flex flex-wrap items-start justify-between gap-3 overflow-hidden rounded-[20px] border border-[#c7e7f0] px-4 py-6 shadow-sm sm:p-9">
      <svg
        aria-hidden="true"
        className="forms-wave pointer-events-none absolute inset-y-0 -right-[23%] -z-10 h-full w-[85%] opacity-80 sm:right-0 sm:w-[65%] sm:opacity-100"
        viewBox="0 0 720 180"
        preserveAspectRatio="none"
        fill="none"
      >
        {Array.from({ length: 46 }, (_, i) => (
          <path
            key={i}
            stroke={`hsl(${188 + (i % 14)} 87% 41% / .48)`}
            d={`M0 ${162 + i} C160 ${170 - i * 5} 230 ${-110 + i * 7} 380 ${90 + i * 2} S570 ${-60 - i * 2} 760 ${45 + i * 4}`}
          />
        ))}
      </svg>
      <div className="flex-1">
        <h1
          className="font-heading text-[33px] font-extrabold leading-tight tracking-tight sm:text-[42px]"
          data-testid="text-admin-forms-title"
        >
          Forms
        </h1>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Build forms and review incoming submissions.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 [&_button]:h-10 [&_button]:rounded-xl [&_button]:shadow-md">
        {activeTab === "builder" && draft ? (
          <>
            <EditorSaveIndicator state={saveState.state} />
            <Button
              onClick={() => saveMutation.mutate(draft)}
              disabled={saveMutation.isPending || editorLock.isReadOnly}
            >
              <Save className="mr-2 h-4 w-4" />
              {saveMutation.isPending ? "Saving…" : "Save Form"}
            </Button>
          </>
        ) : null}
        <Button onClick={handleCreateForm} data-testid="button-create-form">
          <Plus className="mr-2 h-4 w-4" />
          New Form
        </Button>
      </div>
    </div>
  );
}

function useFormMutations({
  onSaved,
  onSaveError,
  onDeleted,
}: {
  onSaved: (saved: CmsForm) => void;
  onSaveError: () => void;
  onDeleted: () => void;
}) {
  const { toast } = useToast();

  const saveMutation = useMutation({
    mutationFn: async (form: EditableForm) => {
      const payload = toFormSavePayload(form);
      const response = form.id.startsWith("draft-")
        ? await apiRequest("POST", "/api/admin/forms", payload)
        : await apiRequest("PUT", `/api/admin/forms/${form.id}`, payload);
      return (await response.json()) as CmsForm;
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/forms"] });
      onSaved(saved);
      toast({ title: "Form saved" });
    },
    onError: (error: Error) => {
      onSaveError();
      toast({ title: "Unable to save form", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/forms/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/forms"] });
      onDeleted();
      toast({ title: "Form deleted" });
    },
    onError: (error: Error) => {
      toast({ title: "Unable to delete form", description: error.message, variant: "destructive" });
    },
  });

  return { saveMutation, deleteMutation };
}

function FormsPageContent() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"builder" | "entries">("entries");
  const [selectedFormId, setSelectedFormId] = useState<string | null>(null);
  const [draft, setDraft] = useState<EditableForm | null>(null);
  const [savedDraftSnapshot, setSavedDraftSnapshot] = useState("");
  const saveFeedbackRef = useRef({
    markSaved: () => {},
    markError: () => {},
    clearFeedback: () => {},
  });
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const draggingFieldTypeRef = useRef<CmsFormFieldType | null>(null);
  const draggingFieldIdRef = useRef<string | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const [formSettingsOpen, setFormSettingsOpen] = useState(true);
  const [openGroups, setOpenGroups] = useState<Record<"standard" | "advanced", boolean>>({
    standard: true,
    advanced: true,
  });

  const { data: forms = [], isLoading } = useQuery<CmsForm[]>({
    queryKey: ["/api/admin/forms"],
    staleTime: 60_000,
  });
  const {
    activeForms,
    selectedEntriesFormId,
    setRequestedEntriesFormId,
    setSelectedEntryId,
    submissions,
    isSubmissionsLoading,
    selectedSubmission,
    deleteSubmissionMutation,
  } = useFormEntries(forms);

  useEffect(() => {
    if (draft) return;
    if (!selectedFormId && forms.length > 0) {
      const normalized = normalizeEditableForm(forms[0]);
      setSelectedFormId(forms[0].id);
      setFormSettingsOpen(true);
      setDraft(normalized);
      setSavedDraftSnapshot(serializeEditableForm(normalized));
      return;
    }

    if (selectedFormId) {
      const match = forms.find((form) => form.id === selectedFormId);
      if (match) {
        const normalized = normalizeEditableForm(match);
        setDraft(normalized);
        setSavedDraftSnapshot(serializeEditableForm(normalized));
      }
    }
  }, [forms, selectedFormId, draft]);

  const { saveMutation, deleteMutation } = useFormMutations({
    onSaved: (saved) => {
      const normalized = normalizeEditableForm(saved);
      setSelectedFormId(saved.id);
      setDraft(normalized);
      setSavedDraftSnapshot(serializeEditableForm(normalized));
      saveFeedbackRef.current.markSaved();
    },
    onSaveError: () => saveFeedbackRef.current.markError(),
    onDeleted: () => {
      setSelectedFieldId(null);
      setSelectedFormId(null);
      setDraft(null);
      setSavedDraftSnapshot("");
    },
  });

  const isSaving = saveMutation.isPending;
  const isDirty = !!draft && serializeEditableForm(draft) !== savedDraftSnapshot;
  const saveState = useEditorSaveState({
    isDirty,
    isSaving,
  });
  const unsavedChangesGuard = useUnsavedChangesGuard({
    isDirty: activeTab === "builder" && isDirty,
    message: "You have unsaved changes to this form. Leave without saving?",
  });
  useLayoutEffect(() => {
    saveFeedbackRef.current = saveState;
  });

  const selectedField = useMemo(
    () => draft?.fields.find((field) => field.id === selectedFieldId) ?? null,
    [draft?.fields, selectedFieldId],
  );
  const choiceKeys = useRowKeys(selectedField?.options ?? EMPTY_OPTIONS);

  const groupedFieldLibrary = useMemo(
    () =>
      FIELD_LIBRARY_GROUPS.map((group) => ({
        ...group,
        items: FIELD_LIBRARY.filter((item) => item.group === group.key),
      })),
    [],
  );

  const selectedFieldLibraryItem = selectedField ? getFieldLibraryItem(selectedField.type) : null;
  const publicFormLink =
    typeof window !== "undefined" && draft?.slug
      ? `${window.location.origin}/forms/${draft.slug}`
      : "";

  const { editorLock } = useLockedResourceEditor({
    resourceType: "form",
    resourceId:
      activeTab === "builder" && draft && !draft.id.startsWith("draft-") ? draft.id : null,
    resourceLabel: "form",
    onConflict: () => {
      setActiveTab("entries");
      setSelectedFormId(null);
      setSelectedFieldId(null);
      setFormSettingsOpen(false);
      setDraft(null);
      setSavedDraftSnapshot("");
    },
  });

  const {
    updateDraft,
    updateField,
    updateFieldConfig,
    replaceFieldType,
    addField,
    removeField,
    updateChoice,
    addChoice,
    removeChoice,
    addListColumn,
    updateListColumn,
    removeListColumn,
    onDropFieldAtIndex,
  } = useFormFieldEditing({
    draft,
    setDraft,
    selectedField,
    selectedFieldId,
    setSelectedFieldId,
    setDropIndex,
    draggingFieldTypeRef,
    draggingFieldIdRef,
  });

  const switchToDraft = (nextDraft: EditableForm) => {
    setSelectedFormId(nextDraft.id);
    setSelectedFieldId(null);
    setFormSettingsOpen(true);
    setDraft(nextDraft);
    setSavedDraftSnapshot(serializeEditableForm(nextDraft));
    saveFeedbackRef.current.clearFeedback();
  };

  const handleCreateForm = () => {
    unsavedChangesGuard.confirmDiscardChanges(() => {
      const blank = createBlankForm();
      switchToDraft(blank);
    });
  };

  const handleSelectForm = (form: CmsForm) => {
    if (selectedFormId === form.id) return;
    unsavedChangesGuard.confirmDiscardChanges(() => {
      switchToDraft(normalizeEditableForm(form));
    });
  };

  const handleTabChange = (value: string) => {
    const nextTab = value === "entries" ? "entries" : "builder";
    if (nextTab === activeTab) return;

    if (nextTab === "entries") {
      unsavedChangesGuard.confirmDiscardChanges(() => setActiveTab("entries"));
      return;
    }

    setActiveTab("builder");
  };

  return (
    <div className="mx-auto max-w-[1600px] space-y-2 p-4 sm:px-[5vw] sm:py-8">
      {activeTab === "builder" ? <EditorLockNotice editorLock={editorLock} /> : null}

      <FormsPageHeader
        activeTab={activeTab}
        draft={draft}
        saveState={saveState}
        saveMutation={saveMutation}
        editorLock={editorLock}
        handleCreateForm={handleCreateForm}
      />

      <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-6">
        <TabsList className="forms-tabs flex h-auto justify-around gap-4 rounded-none border-b bg-transparent p-0 sm:justify-start sm:gap-7">
          <TabsTrigger value="builder" data-testid="tab-forms-builder">
            <Blocks className="h-4 w-4" /> Form Builder
          </TabsTrigger>
          <TabsTrigger value="entries" data-testid="tab-forms-entries">
            <Inbox className="h-4 w-4" /> Form Entries
          </TabsTrigger>
        </TabsList>

        <TabsContent value="builder" className="mt-0">
          <div
            className={cn(
              "grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]",
              editorLock.hasLocking &&
                editorLock.isReadOnly &&
                "pointer-events-none select-none opacity-70",
            )}
          >
            <FormsListCard
              isLoading={isLoading}
              forms={forms}
              selectedFormId={selectedFormId}
              handleSelectForm={handleSelectForm}
            />

            {draft ? (
              <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-6">
                  <FormSettingsCard
                    draft={draft}
                    publicFormLink={publicFormLink}
                    toast={toast}
                    deleteMutation={deleteMutation}
                    editorLock={editorLock}
                    formSettingsOpen={formSettingsOpen}
                    setFormSettingsOpen={setFormSettingsOpen}
                    updateDraft={updateDraft}
                  />
                  <FormFieldsCard
                    draft={draft}
                    dropIndex={dropIndex}
                    setDropIndex={setDropIndex}
                    onDropFieldAtIndex={onDropFieldAtIndex}
                    draggingFieldIdRef={draggingFieldIdRef}
                    setSelectedFieldId={setSelectedFieldId}
                    selectedFieldId={selectedFieldId}
                    removeField={removeField}
                  />
                </div>

                <FieldInspectorCard
                  selectedField={selectedField}
                  setSelectedFieldId={setSelectedFieldId}
                  selectedFieldLibraryItem={selectedFieldLibraryItem}
                  updateField={updateField}
                  replaceFieldType={replaceFieldType}
                  updateFieldConfig={updateFieldConfig}
                  addListColumn={addListColumn}
                  updateListColumn={updateListColumn}
                  removeListColumn={removeListColumn}
                  addChoice={addChoice}
                  choiceKeys={choiceKeys}
                  updateChoice={updateChoice}
                  removeChoice={removeChoice}
                  groupedFieldLibrary={groupedFieldLibrary}
                  openGroups={openGroups}
                  setOpenGroups={setOpenGroups}
                  addField={addField}
                  draggingFieldTypeRef={draggingFieldTypeRef}
                  setDropIndex={setDropIndex}
                />
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-sm text-muted-foreground">
                  Select a form from the library or create a new one to start building.
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <FormEntriesTab
          activeForms={activeForms}
          setRequestedEntriesFormId={setRequestedEntriesFormId}
          setSelectedEntryId={setSelectedEntryId}
          selectedEntriesFormId={selectedEntriesFormId}
          submissions={submissions}
          isSubmissionsLoading={isSubmissionsLoading}
          selectedSubmission={selectedSubmission}
          deleteSubmissionMutation={deleteSubmissionMutation}
        />
      </Tabs>
    </div>
  );
}

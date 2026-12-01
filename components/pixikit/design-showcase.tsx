'use client';

import {
  BellIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CopyIcon,
  FolderIcon,
  InboxIcon,
  LogOutIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  TriangleAlertIcon,
  UserIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { toast } from 'sonner';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '@/components/ui/item';
import { Kbd } from '@/components/ui/kbd';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Slider } from '@/components/ui/slider';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { alertStatus, badgeStatus } from '@/lib/pixikit/status';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const TOKENS = [
  'background',
  'card',
  'popover',
  'muted',
  'accent',
  'secondary',
  'primary',
  'brand',
  'success',
  'warning',
  'destructive',
  'border',
  'sidebar',
  'sidebar-accent',
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
  'input',
  'ring',
];

const MEMBERS = [
  { name: 'Avery Stone', email: 'avery@yourbrand.com', role: 'Owner', status: 'Active' },
  { name: 'Jordan Lee', email: 'jordan@yourbrand.com', role: 'Admin', status: 'Active' },
  { name: 'Sam Rivera', email: 'sam@yourbrand.com', role: 'Member', status: 'Invited' },
];

const SIGN_UPS = [
  { month: 'Jan', team: 186, solo: 80 },
  { month: 'Feb', team: 305, solo: 200 },
  { month: 'Mar', team: 237, solo: 120 },
  { month: 'Apr', team: 273, solo: 190 },
  { month: 'May', team: 309, solo: 130 },
  { month: 'Jun', team: 314, solo: 140 },
];

const CHART = {
  team: { label: 'Team', color: 'var(--chart-1)' },
  solo: { label: 'Solo', color: 'var(--chart-2)' },
} satisfies ChartConfig;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4">
      <h2 className="font-mono text-xs tracking-[0.16em] text-muted-foreground uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

/**
 * The shadcn/ui components in the registry, in whatever look surrounds them:
 * the page's own, or a scoped one in the theme playground. Toasts need a
 * `<Toaster />` on the page.
 */
export function DesignShowcase({ heading = true }: { heading?: boolean }) {
  return (
    <TooltipProvider>
      <div data-slot="design-showcase" className="grid gap-12">
        {heading && (
          <header className="grid gap-2">
            <h1 className="font-display text-3xl font-medium tracking-tight">Design system</h1>
            <p className="text-muted-foreground">
              The shadcn/ui components in the registry, in the product&apos;s theme.
            </p>
          </header>
        )}

        <Section title="Tokens">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {TOKENS.map((token) => (
              <div key={token} className="grid gap-1.5">
                <div className="h-12 rounded-md border" style={{ background: `var(--${token})` }} />
                <span className="font-mono text-xs text-muted-foreground">{token}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Create Project</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Delete Project</Button>
            <Button variant="link">Link</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon" variant="outline" aria-label="Add">
              <PlusIcon />
            </Button>
            <Button disabled>
              <Spinner /> Saving
            </Button>
            <Button disabled>Disabled</Button>
            <Button variant="outline">
              <CopyIcon /> Copy Key
            </Button>
            <ButtonGroup>
              <Button variant="outline">Day</Button>
              <Button variant="outline">Week</Button>
              <Button variant="outline">Month</Button>
            </ButtonGroup>
          </div>
        </Section>

        <Section title="Form Fields">
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="showcase-name">Project Name</FieldLabel>
              <Input id="showcase-name" placeholder="Acme Analytics" />
              <FieldDescription>Shown to your team and in invoices.</FieldDescription>
            </Field>
            <Field data-invalid>
              <FieldLabel htmlFor="showcase-email">Email</FieldLabel>
              <Input id="showcase-email" type="email" defaultValue="avery@" aria-invalid />
              <FieldError>Enter a valid email address</FieldError>
            </Field>
            <Field>
              <FieldLabel htmlFor="showcase-region">Region</FieldLabel>
              <Select defaultValue="eu">
                <SelectTrigger id="showcase-region">
                  <SelectValue placeholder="Pick a region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="us">United States</SelectItem>
                  <SelectItem value="eu">European Union</SelectItem>
                  <SelectItem value="ap">Asia Pacific</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="showcase-search">Search</FieldLabel>
              <InputGroup>
                <InputGroupInput id="showcase-search" placeholder="Find a project" />
                <InputGroupAddon>
                  <SearchIcon />
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                  <Kbd>⌘K</Kbd>
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel htmlFor="showcase-description">Description</FieldLabel>
              <Textarea id="showcase-description" placeholder="What does this project do?" />
            </Field>
            <Field>
              <FieldLabel htmlFor="showcase-seats">Seats</FieldLabel>
              <Slider id="showcase-seats" aria-label="Seats" defaultValue={[40]} />
              <FieldDescription>Drag to change how many members can join.</FieldDescription>
            </Field>
          </FieldGroup>
          <div className="flex flex-wrap items-start gap-10">
            <Field orientation="horizontal" className="w-auto">
              <Checkbox id="showcase-updates" defaultChecked />
              <FieldLabel htmlFor="showcase-updates">Email me product updates</FieldLabel>
            </Field>
            <Field orientation="horizontal" className="w-auto">
              <Switch id="showcase-2fa" defaultChecked />
              <FieldLabel htmlFor="showcase-2fa">Require two-factor sign-in</FieldLabel>
            </Field>
            <RadioGroup defaultValue="monthly" className="w-auto">
              <Field orientation="horizontal">
                <RadioGroupItem id="showcase-monthly" value="monthly" />
                <FieldLabel htmlFor="showcase-monthly">Monthly</FieldLabel>
              </Field>
              <Field orientation="horizontal">
                <RadioGroupItem id="showcase-yearly" value="yearly" />
                <FieldLabel htmlFor="showcase-yearly">Yearly</FieldLabel>
              </Field>
            </RadioGroup>
          </div>
        </Section>

        <Section title="Badges">
          <div className="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="destructive">Failed</Badge>
            <Badge variant="outline" className={badgeStatus.brand}>
              New
            </Badge>
            <Badge variant="outline" className={badgeStatus.success}>
              Active
            </Badge>
            <Badge variant="outline" className={badgeStatus.warning}>
              Past Due
            </Badge>
          </div>
        </Section>

        <Section title="Alerts">
          <div className="grid gap-3">
            <Alert>
              <BellIcon />
              <AlertTitle>Maintenance on Sunday</AlertTitle>
              <AlertDescription>
                The dashboard is read-only from 02:00 to 03:00 UTC.
              </AlertDescription>
            </Alert>
            <Alert className={alertStatus.success}>
              <CircleCheckIcon />
              <AlertTitle>Domain Verified</AlertTitle>
              <AlertDescription>Members with this domain now sign in through SSO.</AlertDescription>
            </Alert>
            <Alert className={alertStatus.warning}>
              <TriangleAlertIcon />
              <AlertTitle>Card Expires Soon</AlertTitle>
              <AlertDescription>Update your payment method before 30 November.</AlertDescription>
            </Alert>
            <Alert variant="destructive">
              <CircleAlertIcon />
              <AlertTitle>Payment Failed</AlertTitle>
              <AlertDescription>We will retry in three days.</AlertDescription>
            </Alert>
          </div>
        </Section>

        <Section title="Cards, Tabs and Charts">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>Keys act with the scopes you give them.</CardDescription>
                <CardAction>
                  <Button size="sm" variant="outline">
                    <PlusIcon /> Create Key
                  </Button>
                </CardAction>
              </CardHeader>
              <CardContent className="grid gap-4">
                <Tabs defaultValue="general">
                  <TabsList>
                    <TabsTrigger value="general">General</TabsTrigger>
                    <TabsTrigger value="members">Members</TabsTrigger>
                    <TabsTrigger value="billing">Billing</TabsTrigger>
                  </TabsList>
                  <TabsContent value="general" className="text-sm text-muted-foreground">
                    Boxed tabs, the default.
                  </TabsContent>
                  <TabsContent value="members" className="text-sm text-muted-foreground">
                    Three members.
                  </TabsContent>
                  <TabsContent value="billing" className="text-sm text-muted-foreground">
                    Pro license.
                  </TabsContent>
                </Tabs>
                <Separator />
                <Tabs defaultValue="month">
                  <TabsList variant="line">
                    <TabsTrigger value="month">Monthly</TabsTrigger>
                    <TabsTrigger value="year">Yearly</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardContent>
              <CardFooter className="justify-end">
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </CardFooter>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Sign-ups</CardTitle>
                <CardDescription>Team and solo accounts, last six months.</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={CHART} className="max-h-56 w-full">
                  <BarChart accessibilityLayer data={SIGN_UPS}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="team" fill="var(--color-team)" radius={4} />
                    <Bar dataKey="solo" fill="var(--color-solo)" radius={4} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </Section>

        <Section title="Table and Pagination">
          <Card className="gap-0 py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Member</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MEMBERS.map((member) => (
                  <TableRow key={member.email}>
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {member.name
                              .split(' ')
                              .map((part) => part[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="grid">
                          <span className="font-medium">{member.name}</span>
                          <span className="text-muted-foreground">{member.email}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{member.role}</TableCell>
                    <TableCell>
                      {member.status === 'Active' ? (
                        <Badge variant="outline" className={badgeStatus.success}>
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary">{member.status}</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious href="#" />
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#" isActive>
                  1
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationLink href="#">2</PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext href="#" />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </Section>

        <Section title="Navigation and Lists">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="grid content-start gap-4">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="#">Projects</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbLink href="#">Acme Analytics</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage>Settings</BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
              <Accordion type="single" collapsible defaultValue="keys">
                <AccordionItem value="keys">
                  <AccordionTrigger>Who can create API keys?</AccordionTrigger>
                  <AccordionContent>Owners and admins of the organization.</AccordionContent>
                </AccordionItem>
                <AccordionItem value="files">
                  <AccordionTrigger>Where are files stored?</AccordionTrigger>
                  <AccordionContent>In the storage provider you configure.</AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
            <ItemGroup className="rounded-lg border">
              <Item>
                <ItemMedia variant="icon">
                  <FolderIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Acme Analytics</ItemTitle>
                  <ItemDescription>Updated two hours ago</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button variant="outline" size="sm">
                    Open
                  </Button>
                </ItemActions>
              </Item>
              <ItemSeparator />
              <Item>
                <ItemMedia variant="icon">
                  <FolderIcon />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Billing Export</ItemTitle>
                  <ItemDescription>Updated yesterday</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button variant="outline" size="sm">
                    Open
                  </Button>
                </ItemActions>
              </Item>
            </ItemGroup>
          </div>
        </Section>

        <Section title="Empty and Loading States">
          <div className="grid gap-6 sm:grid-cols-2">
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <InboxIcon />
                </EmptyMedia>
                <EmptyTitle>No Invoices Yet</EmptyTitle>
                <EmptyDescription>Invoices appear here after your first payment.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button size="sm">Add Payment Method</Button>
              </EmptyContent>
            </Empty>
            <div className="grid content-center gap-3 rounded-lg border p-6">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="grid flex-1 gap-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
              <Skeleton className="h-24" />
              <Progress value={62} aria-label="Storage used" />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Spinner /> Spinner, for an action in flight
              </div>
            </div>
          </div>
        </Section>

        <Section title="Overlays">
          <div className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Open Dialog</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Rename Project</DialogTitle>
                  <DialogDescription>The new name shows everywhere right away.</DialogDescription>
                </DialogHeader>
                <Input defaultValue="Acme Analytics" aria-label="Project name" />
                <DialogFooter>
                  <Button>Save Name</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Delete Project</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Acme Analytics?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Its data, keys and members are removed. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction variant="destructive">Delete Project</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline">Open Sheet</Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>Invite Members</SheetTitle>
                  <SheetDescription>They get an email with a link to join.</SheetDescription>
                </SheetHeader>
                <div className="px-4">
                  <Input placeholder="name@yourbrand.com" aria-label="Email" />
                </div>
                <SheetFooter>
                  <Button>Send Invites</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">Account Menu</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                <DropdownMenuLabel>avery@yourbrand.com</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <UserIcon /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <SettingsIcon /> Settings <DropdownMenuShortcut>⌘,</DropdownMenuShortcut>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                  <LogOutIcon /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">Open Popover</Button>
              </PopoverTrigger>
              <PopoverContent className="grid gap-2 text-sm">
                <p className="font-medium">Usage This Month</p>
                <p className="text-muted-foreground">8,240 of 10,000 API calls.</p>
              </PopoverContent>
            </Popover>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Notifications">
                  <BellIcon />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Notifications</TooltipContent>
            </Tooltip>

            <Button variant="secondary" onClick={() => toast('Changes saved')}>
              Show Toast
            </Button>
          </div>
        </Section>
      </div>
    </TooltipProvider>
  );
}

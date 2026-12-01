/**
 * MakeV1's status colors as class names for shadcn/ui's Badge and Alert, which
 * ship with `destructive` only. The shadcn files stay as shadcn wrote them:
 *
 *   <Badge variant="outline" className={badgeStatus.success}>Active</Badge>
 *   <Alert className={alertStatus.warning}>...</Alert>
 */
export const badgeStatus = {
  brand: 'border-brand/30 bg-brand/10 text-brand',
  success: 'border-success/30 bg-success/10 text-success',
  warning: 'border-warning/30 bg-warning/10 text-warning',
} as const;

export const alertStatus = {
  success: 'border-success/30 bg-success/5 [&>svg]:text-success',
  warning: 'border-warning/30 bg-warning/5 [&>svg]:text-warning',
} as const;

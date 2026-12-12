import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

type PickProps = {
  value: string
  onChange: (v: string) => void
  options: [string, string][]
  placeholder?: string
  className?: string
  name?: string
}

export function Pick({ value, onChange, options, placeholder, className, name }: PickProps) {
  return (
    <Select value={value} onValueChange={onChange} name={name}>
      <SelectTrigger className={className ?? 'w-full'}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map(([v, l]) => (
          <SelectItem key={v} value={v}>
            {l}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function Field({
  label,
  className,
  disabled,
  suffix,
  ...props
}: React.ComponentProps<typeof Input> & { label: string; disabled?: boolean; suffix?: React.ReactNode }) {
  return (
    <Label className={`grid gap-2 ${className ?? ''}`}>
      {label}
      <div className='relative flex items-center'>
        <Input {...props} disabled={disabled} className={disabled ? 'bg-muted' : ''} />
        {suffix && <span className='absolute right-3 pointer-events-none'>{suffix}</span>}
      </div>
    </Label>
  )
}

export function Area({ label, className, ...props }: React.ComponentProps<typeof Textarea> & { label: string }) {
  return (
    <Label className={`grid gap-2 ${className ?? ''}`}>
      {label}
      <Textarea {...props} />
    </Label>
  )
}

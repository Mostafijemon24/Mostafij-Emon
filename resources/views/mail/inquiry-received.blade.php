<x-mail::message>
# New enquiry

**{{ $inquiry->name }}** ({{ $inquiry->email }}) sent an enquiry through the contact form.

<x-mail::table>
| | |
|:--|:--|
| Service | {{ $inquiry->service }} |
| Budget | {{ $inquiry->budget }} |
| Timeline | {{ $inquiry->timeline }} |
| Website | {{ $inquiry->website ?: '—' }} |
</x-mail::table>

<x-mail::panel>
{{ $inquiry->message }}
</x-mail::panel>

Reply to this email to answer {{ $inquiry->name }} directly.
</x-mail::message>

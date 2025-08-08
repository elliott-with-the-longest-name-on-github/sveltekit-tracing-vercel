<script lang="ts">
	import { getMessage, increment } from './get-message.remote';
</script>

<h1>{await getMessage()}</h1>
<button onclick={() => increment().updates(getMessage().withOverride((prev) => prev + 1))}
	>Increment</button
>


const {Sandbox} = require('@e2b/code-interpreter')


async function yoo() {
  

const sbx = await Sandbox.create('vvwib0f9jpdm9452qybz', {
apiKey: 'e2b_b618dd7a006f9359fd14ac1515d466eb7d9b6ef6',
})

const files = await sbx.files.list('/home/user')
    console.log(files)}

yoo()
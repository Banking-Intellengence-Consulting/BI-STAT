export interface MTMessage {
    messageType: string
    field20: Field20
    field23B: Field23B
    field26T: any
    field32A: Field32A
    field33B: any
    field36: any
    field50A: Field50A
    field50F: any
    field50K: any
    field51A: any
    uetr: any
    field52A: any
    field52D: any
    field53A: any
    field53B: any
    field53D: any
    field54A: any
    field54B: any
    field54D: any
    field55A: any
    field55B: any
    field55D: any
    field56A: any
    field56C: any
    field56D: any
    field57A: any
    field57B: any
    field57C: any
    field57D: any
    field59A: any
    field59F: any
    field59: Field59
    field70: any
    field71A: Field71A
    field71G: any
    field72: any
    field77B: any
    field13C: any[]
    field23E: any[]
    field71F: any[]
    serviceId: string
    swiftMessage: SwiftMessage
    logicalTerminal: string
    sessionNumber: string
    messagePriority: string
    input: boolean
    outgoing: boolean
    output: boolean
    incoming: boolean
    sender: string
    receiver: string
    signature: any
    mtId: MtId2
    fields: Field[]
    variant: any
    applicationId: string
    sequenceNumber: string
    mt: boolean
    mx: boolean
    messageStandardType: string
  }
  
  export interface Field20 {
    components: string[]
    component1: string
    componentLabels: string[]
    reference: string
    name: string
    value: string
    generic: boolean
    valueDisplay: string
    empty: boolean
  }
  
  export interface Field23B {
    components: string[]
    component1: string
    componentLabels: string[]
    name: string
    value: string
    type: string
    generic: boolean
    valueDisplay: string
    empty: boolean
  }
  
  export interface Field32A {
    components: string[]
    component1: string
    amountBigDecimal: number
    component1AsCalendar: string
    dateAsCalendar: string
    component2: string
    component2AsCurrency: string
    currencyAsCurrency: string
    component3: string
    component3AsBigDecimal: number
    component3AsNumber: number
    amountAsBigDecimal: number
    amountAsNumber: number
    valueDisplay: string
    componentLabels: string[]
    amount: string
    name: string
    value: string
    generic: boolean
    currency: string
    date: string
    empty: boolean
  }
  
  export interface Field50A {
    components: string[]
    component1: string
    component2: string
    account: string
    component2AsBIC: Component2AsBic
    identifierCode: string
    identifierCodeAsBIC: IdentifierCodeAsBic
    bicasBIC: BicasBic
    bic: string
    componentLabels: string[]
    lines: string[]
    name: string
    value: string
    generic: boolean
    valueDisplay: string
    empty: boolean
  }
  
  export interface Component2AsBic {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  
  export interface IdentifierCodeAsBic {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  
  export interface BicasBic {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  
  export interface Field59 {
    components: string | undefined[]
    component1: string
    component2: string
    component3: string
    component4: any
    component5: any
    nameAndAddressLine1: string
    nameAndAddress: string
    nameAndAddressLine2: string
    nameAndAddressLine3: any
    nameAndAddressLine4: any
    account: string
    componentLabels: string[]
    lines: string[]
    name: string
    value: string
    generic: boolean
    valueDisplay: string
    empty: boolean
  }
  
  export interface Field71A {
    components: string[]
    component1: string
    componentLabels: string[]
    code: string
    name: string
    value: string
    generic: boolean
    valueDisplay: string
    empty: boolean
  }
  
  export interface SwiftMessage {
    block1: Block1
    block2: Block2
    block3: Block3
    block4: Block4
    block5: Block5
    userBlocks: any
    unparsedTexts: UnparsedTexts9
    unparsedTextsSize: number
    fragment: boolean
    lastFragment: boolean
    cov: boolean
    stp: boolean
    remit: boolean
    pde: any
    pdm: any
    mir: any
    mor: any
    mur: string
    linked: boolean
    linkages: any[]
    serviceMessage21: boolean
    ack: boolean
    nack: boolean
    tagNames: string[]
    serviceTypeIdentifier: any
    gpi: boolean
    blockCount: number
    direction: string
    uuid: string
    input: boolean
    outgoing: boolean
    output: boolean
    incoming: boolean
    sender: string
    receiver: string
    signature: any
    mtId: MtId
    typeInt: number
    uetr: any
    serviceMessage: boolean
    category: string
    correspondentBIC: CorrespondentBic
    type: string
    variant: any
  }
  
  export interface Block1 {
    unparsedTexts: UnparsedTexts
    input: boolean
    output: boolean
    blockType: any
    applicationId: string
    serviceId: string
    logicalTerminal: string
    sessionNumber: string
    sequenceNumber: string
    blockValue: string
    serviceIdType: string
    bic: Bic
    name: string
    value: string
    empty: boolean
    number: number
    unparsedTextsSize: number
    tagBlock: boolean
  }
  
  export interface UnparsedTexts {
    texts: any[]
    asFINString: string
  }
  
  export interface Bic {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  
  export interface Block2 {
    unparsedTexts: UnparsedTexts2
    input: boolean
    output: boolean
    blockType: string
    messagePriority: string
    messageType: string
    receiverAddress: string
    deliveryMonitoring: string
    obsolescencePeriod: any
    receiverBIC: ReceiverBic
    deliveryMonitoringType: string
    blockValue: string
    value: string
    empty: boolean
    messagePriorityType: string
    name: string
    number: number
    unparsedTextsSize: number
    tagBlock: boolean
  }
  
  export interface UnparsedTexts2 {
    texts: any[]
    asFINString: string
  }
  
  export interface ReceiverBic {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  
  export interface Block3 {
    unparsedTexts: UnparsedTexts3
    input: boolean
    output: boolean
    blockType: any
    tags: Tag[]
    stp: boolean
    name: string
    number: number
    tagMap: TagMap
    empty: boolean
    unparsedTextsSize: number
    tagBlock: boolean
  }
  
  export interface UnparsedTexts3 {
    texts: any[]
    asFINString: string
  }
  
  export interface Tag {
    name: string
    value: string
    unparsedTexts: UnparsedTexts4
    unparsedTextsSize: number
    letterOption: any
    nameAsInt: number
    number: number
  }
  
  export interface UnparsedTexts4 {
    texts: any[]
    asFINString: string
  }
  
  export interface TagMap {
    "108": string
  }
  
  export interface Block4 {
    unparsedTexts: UnparsedTexts5
    input: boolean
    output: boolean
    blockType: any
    tags: Tag2[]
    name: string
    number: number
    tagMap: TagMap2
    empty: boolean
    unparsedTextsSize: number
    tagBlock: boolean
  }
  
  export interface UnparsedTexts5 {
    texts: string[]
    asFINString: string
  }
  
  export interface Tag2 {
    name: string
    value: string
    unparsedTexts: UnparsedTexts6
    unparsedTextsSize: number
    letterOption?: string
    nameAsInt: number
    number: number
  }
  
  export interface UnparsedTexts6 {
    texts: any[]
    asFINString: string
  }
  
  export interface TagMap2 {
    "20": string
    "59": string
    "23B": string
    "32A": string
    "50A": string
    "71A": string
  }
  
  export interface Block5 {
    unparsedTexts: UnparsedTexts7
    input: boolean
    output: boolean
    blockType: any
    tags: Tag3[]
    name: string
    number: number
    tagMap: TagMap3
    empty: boolean
    unparsedTextsSize: number
    tagBlock: boolean
  }
  
  export interface UnparsedTexts7 {
    texts: any[]
    asFINString: string
  }
  
  export interface Tag3 {
    name: string
    value: string
    unparsedTexts: UnparsedTexts8
    unparsedTextsSize: number
    letterOption: string
    nameAsInt: number
    number: any
  }
  
  export interface UnparsedTexts8 {
    texts: any[]
    asFINString: string
  }
  
  export interface TagMap3 {
    CHK: string
  }
  
  export interface UnparsedTexts9 {
    texts: string[]
    asFINString: string
  }
  
  export interface MtId {
    businessProcess: string
    messageType: string
    variant: any
  }
  
  export interface CorrespondentBic {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  
  export interface MtId2 {
    businessProcess: string
    messageType: string
    variant: any
  }
  
  export interface Field {
    components: string | undefined[]
    component1: string
    componentLabels: string[]
    reference?: string
    name: string
    value: string
    generic: boolean
    valueDisplay: string
    empty: boolean
    type?: string
    amountBigDecimal?: number
    component1AsCalendar?: string
    dateAsCalendar?: string
    component2?: string
    component2AsCurrency?: string
    currencyAsCurrency?: string
    component3?: string
    component3AsBigDecimal?: number
    component3AsNumber?: number
    amountAsBigDecimal?: number
    amountAsNumber?: number
    amount?: string
    currency?: string
    date?: string
    account?: string
    component2AsBIC?: Component2AsBic2
    identifierCode?: string
    identifierCodeAsBIC?: IdentifierCodeAsBic2
    bicasBIC?: BicasBic2
    bic?: string
    lines?: string[]
    component4: any
    component5: any
    nameAndAddressLine1?: string
    nameAndAddress?: string
    nameAndAddressLine2?: string
    nameAndAddressLine3: any
    nameAndAddressLine4: any
    code?: string
  }
  
  export interface Component2AsBic2 {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  
  export interface IdentifierCodeAsBic2 {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  
  export interface BicasBic2 {
    branch: string
    institution: string
    country: string
    location: string
    subtype: any
    branchOrDefault: string
    testAndTraining: boolean
    nonLive: boolean
    bic8: string
    bic11: string
    live: boolean
    valid: boolean
  }
  

  export interface RootMTMessage {
    id: number
    mtCategory: string
    mt1xx: Mt1xx
  }
  
  export interface Mt1xx {
    id: number
    direction: string
    createdAt: string
    messageType: string
    senderReference: string
    receiverReference: string
    transactionReference: string
    bankOperationCode: string
    valueDate: string
    valueDateString: string
    currency: string
    amount: number
    orderingCustomerAccount: any
    orderingCustomerName: any
    orderingInstitution: any
    sendersCorrespondent: any
    receiversCorrespondent: any
    thirdReimbursementInstitution: any
    beneficiaryCustomerAccount: string
    beneficiaryCustomerName: string
    detailsOfCharges: string
    senderToReceiverInfo: any
    remittanceInformation: any
    exchangeRate: any
    regulatoryReporting: any
    senderChargeAmount: any
    senderChargeCurrency: any
    chargesInformations: any[]
    instructionCodes: any[]
  }

  export interface TreeMTMessage {
    
  }
  
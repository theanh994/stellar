import { Buffer } from "buffer";
import { Address } from '@stellar/stellar-sdk';
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from '@stellar/stellar-sdk/contract';
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Typepoint,
  Duration,
} from '@stellar/stellar-sdk/contract';
export * from '@stellar/stellar-sdk'
export * as contract from '@stellar/stellar-sdk/contract'
export * as rpc from '@stellar/stellar-sdk/rpc'

if (typeof window !== 'undefined') {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CDSMFO4NSANHE6BPAKNCELLPSFEM7MBMRTD5773YHAXNTQVTV2BGAGUY",
  }
} as const


export interface Client {
  /**
   * Construct and simulate a register transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Đăng ký hoặc cập nhật một attribute (e.g., email, name) cho user
   */
  register: ({user, attr_key, attr_value}: {user: string, attr_key: string, attr_value: Buffer}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_attribute transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Lấy hash của attribute cho user
   */
  get_attribute: ({user, attr_key}: {user: string, attr_key: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Buffer>>

  /**
   * Construct and simulate a verify transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Xác minh attribute bằng cách so sánh hash
   */
  verify: ({user, attr_key, challenge_data}: {user: string, attr_key: string, challenge_data: Buffer}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<boolean>>

  /**
   * Construct and simulate a authorize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Ủy quyền cho bên thứ ba truy cập một attribute cụ thể
   */
  authorize: ({user, third_party, attr_key}: {user: string, third_party: string, attr_key: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a get_shared_attribute transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Lấy attribute bởi bên thứ ba (nếu được ủy quyền)
   */
  get_shared_attribute: ({user, third_party, attr_key}: {user: string, third_party: string, attr_key: string}, options?: {
    /**
     * The fee to pay for the transaction. Default: BASE_FEE
     */
    fee?: number;

    /**
     * The maximum amount of time to wait for the transaction to complete. Default: DEFAULT_TIMEOUT
     */
    timeoutInSeconds?: number;

    /**
     * Whether to automatically simulate the transaction when constructing the AssembledTransaction. Default: true
     */
    simulate?: boolean;
  }) => Promise<AssembledTransaction<Buffer>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAAAAAEvEkMSDbmcga8O9IGhv4bq3YyBj4bqtcCBuaOG6rXQgbeG7mXQgYXR0cmlidXRlIChlLmcuLCBlbWFpbCwgbmFtZSkgY2hvIHVzZXIAAAAACHJlZ2lzdGVyAAAAAwAAAAAAAAAEdXNlcgAAABMAAAAAAAAACGF0dHJfa2V5AAAAEQAAAAAAAAAKYXR0cl92YWx1ZQAAAAAADgAAAAA=",
        "AAAAAAAAACNM4bqleSBoYXNoIGPhu6dhIGF0dHJpYnV0ZSBjaG8gdXNlcgAAAAANZ2V0X2F0dHJpYnV0ZQAAAAAAAAIAAAAAAAAABHVzZXIAAAATAAAAAAAAAAhhdHRyX2tleQAAABEAAAABAAAD7gAAACA=",
        "AAAAAAAAAC5Yw6FjIG1pbmggYXR0cmlidXRlIGLhurFuZyBjw6FjaCBzbyBzw6FuaCBoYXNoAAAAAAAGdmVyaWZ5AAAAAAADAAAAAAAAAAR1c2VyAAAAEwAAAAAAAAAIYXR0cl9rZXkAAAARAAAAAAAAAA5jaGFsbGVuZ2VfZGF0YQAAAAAADgAAAAEAAAAB",
        "AAAAAAAAAEThu6Z5IHF1eeG7gW4gY2hvIGLDqm4gdGjhu6kgYmEgdHJ1eSBj4bqtcCBt4buZdCBhdHRyaWJ1dGUgY+G7pSB0aOG7gwAAAAlhdXRob3JpemUAAAAAAAADAAAAAAAAAAR1c2VyAAAAEwAAAAAAAAALdGhpcmRfcGFydHkAAAAAEwAAAAAAAAAIYXR0cl9rZXkAAAARAAAAAA==",
        "AAAAAAAAAEFM4bqleSBhdHRyaWJ1dGUgYuG7n2kgYsOqbiB0aOG7qSBiYSAobuG6v3UgxJHGsOG7o2Mg4buneSBxdXnhu4FuKQAAAAAAABRnZXRfc2hhcmVkX2F0dHJpYnV0ZQAAAAMAAAAAAAAABHVzZXIAAAATAAAAAAAAAAt0aGlyZF9wYXJ0eQAAAAATAAAAAAAAAAhhdHRyX2tleQAAABEAAAABAAAD7gAAACA=" ]),
      options
    )
  }
  public readonly fromJSON = {
    register: this.txFromJSON<null>,
        get_attribute: this.txFromJSON<Buffer>,
        verify: this.txFromJSON<boolean>,
        authorize: this.txFromJSON<null>,
        get_shared_attribute: this.txFromJSON<Buffer>
  }
}
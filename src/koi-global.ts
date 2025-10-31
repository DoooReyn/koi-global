import { KoiAppArgs } from "koi-app-args";
import { Koi, KoiPlugin } from "koi-core";

@Koi.Reg("Global")
export class KoiGlobal extends KoiPlugin {
    override readonly name: string = "Koi.Plugin.Global";
    override readonly version: string = "0.0.1";
    override readonly description: string = "全局环境插件";
    override readonly author: string = "Koi Team | DoooReyn";
    override onAttach(): void {
        this.all = [this.raw, this.user];
    }
    override onDetach(): void {}

    /** 原始环境 */
    private raw: Record<string | symbol, any> = globalThis || window || self || frames || {};

    /** 用户环境 */
    private user: Record<string | symbol, any> = {};

    /** 全局环境列表 */
    private all!: Record<string | symbol, any>[];

    /**
     * 向全局环境中注入指定环境
     * @param env 环境对象
     */
    inject(env: Record<string | symbol, any>) {
        this.all.indexOf(env) !== -1 || this.all.push(env);
    }

    /**
     * 从全局环境中移除指定环境
     * @param env 环境对象
     */
    eject(env: Record<string | symbol, any>) {
        const index = this.all.indexOf(env);
        if (index !== -1) this.all.splice(index, 1);
    }

    /**
     * 检查全局环境中是否存在指定键的值
     * @param key 键名
     * @returns 是否存在
     */
    has(key: string | symbol) {
        let has = false;
        for (let i = this.all.length; i >= 0; i--) {
            if (this.all[i][key] !== undefined) {
                has = true;
                break;
            }
        }
        return has;
    }

    /**
     * 设置全局环境中指定键的值
     * @param key 键名
     * @param value 值
     */
    set(key: string | symbol, value: any) {
        if (!this.has(key)) {
            if (Koi.Shared.use(KoiAppArgs).isDev) {
                this.raw[key] = value;
            } else {
                this.user[key] = value;
            }
        }
    }

    /**
     * 从全局环境中删除指定键的值
     * @param key 键名
     */
    unset(key: string) {
        const env = Koi.Shared.use(KoiAppArgs).isDev ? this.raw : this.user;
        delete env[key];
    }

    /**
     * 从全局环境中获取指定键的值
     * @param key 键名
     * @returns 值
     */
    acquire<T>(key: string): T | undefined {
        for (let i = this.all.length; i >= 0; i--) {
            if (this.all[i][key] !== undefined) {
                return this.all[i][key] as T;
            }
        }
        return undefined;
    }
}

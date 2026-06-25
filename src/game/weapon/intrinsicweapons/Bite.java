package game.weapon.intrinsicweapons;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.weapons.IntrinsicWeapon;
import game.divinethings.*;
import game.weapon.weaponart.WeaponArt;

import java.util.Map;
import java.util.Random;

/**
 * @author vanshika
 * Bite class used to create intrinsic weapon on dancing lion
 */
public class Bite extends IntrinsicWeapon implements WeaponArt {
    Display display = new Display();
    private DivinePower divinePower;
    private Transition<DivinePower> currentTransition;
    private Map<DivinePower, Transition<DivinePower>> powerTransitions;

    /**
     * Bite method to define trnasition power logic flow
     */
    public Bite() {
        super(150, "bites", 30);
        DivinePower windPower = new WindPower();
        DivinePower frostPower = new FrostPower();
        DivinePower lightningPower = new LightningPower();

        Map<DivinePower, Double> windTransitions = Map.of(frostPower, 30.0, lightningPower, 70.0);
        Map<DivinePower, Double> frostTransitions = Map.of(windPower, 100.0);
        Map<DivinePower, Double> lightningTransitions = Map.of(frostPower, 40.0, windPower, 40.0, lightningPower, 20.0);

        powerTransitions = Map.of(
                windPower, new Transition<>(windPower, windTransitions),
                frostPower, new Transition<>(frostPower, frostTransitions),
                lightningPower, new Transition<>(lightningPower, lightningTransitions)
        );

        this.divinePower = windPower;
        this.currentTransition = powerTransitions.get(divinePower);
    }

    @Override
    public String attack(Actor attacker, Actor target, GameMap map) {
        StringBuilder result = new StringBuilder();

        if (new Random().nextInt(100) < 25) {
            DivinePower newPower = currentTransition.transition();
            if (!divinePower.equals(newPower)) {
                divinePower = newPower;
                currentTransition = powerTransitions.get(newPower);
                result.append(attacker + " changed their divine power to " + newPower + "\n");
            }
        }

        // biting the person
        Random rand = new Random();
        if (!(rand.nextInt(100) < this.hitRate)) {
            return attacker + " misses " + target + ".";
        } else {
            target.hurt(damage);
            result.append(String.format("%s %s %s for %d damage", attacker, verb, target, damage)).append("\n");
        }
        result.append(divinePower.execute(attacker, target, map));

        return result.toString();
    }

    /**
     * This initiates the attack method and allows an actor to attack
     *
     * @param attacker The actor performing the action.
     * @param target   The actor to attack
     * @param map      The map the actor is on.
     */
    @Override
    public void perform(Actor attacker, Actor target, GameMap map) {
        String result = attack(attacker, target, map);
        display.println(result);
    }
}

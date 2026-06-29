package game.weapon.intrinsicweapons;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.weapons.IntrinsicWeapon;
import game.attributes.Status;
import game.attributes.StingEffect;
import java.util.Random;

/**
 * Represents a PoisonSting intrinsic weapon.
 * The weapon deals physical damage and can inflict poison over time.
 * @author Clarisse Tandra
 * Modified by: Jasmine Subroto
 */
public class PoisonSting extends IntrinsicWeapon {
    private static final int POISON_DAMAGE = 10;
    private static final int POISON_TICKS = 2;

    /**
     * Constructor to initialize the PoisonSting with base damage and hit rate.
     */
    public PoisonSting(){
        super(25, "stings", 25);
    }

    /**
     * Executes an attack using PoisonSting, applying damage and potentially poison to the target.
     * @param attacker the Actor performing the attack
     * @param target the Actor being attacked
     * @param map The map where the attack occurs
     * @return a description of the attack result
     */
    @Override
    public String attack(Actor attacker, Actor target, GameMap map){
        Random rand = new Random();
        if (!(rand.nextInt(100) < this.hitRate)) {
            return attacker + " misses " + target + ".";
        }
        else{
            target.hurt(damage);
            if(new Random().nextInt(100) < 30){
                if(!target.hasCapability(Status.POISON_RESISTANT)){
                    target.addStatusEffect(new StingEffect(POISON_TICKS, POISON_DAMAGE));
                }
            }
        }
        return String.format("%s %s %s for %d damage", attacker, verb, target, damage);
    }
}
